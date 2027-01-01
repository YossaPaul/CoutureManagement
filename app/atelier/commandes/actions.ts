"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type OrderState = { error?: string; success?: string };

export async function createOrder(_state: OrderState, formData: FormData): Promise<OrderState> {
  const clientId = String(formData.get("client_id") ?? "");
  const reference = String(formData.get("reference") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const total = Number(formData.get("total_amount"));
  const deposit = Number(formData.get("deposit_amount") || 0);
  const dueDate = String(formData.get("due_date") ?? "").trim();

  if (!clientId || reference.length < 2 || reference.length > 60) return { error: "Sélectionnez un client et indiquez une référence valide." };
  if (!Number.isFinite(total) || total < 0 || !Number.isFinite(deposit) || deposit < 0 || deposit > total) {
    return { error: "Vérifiez le montant total et l'acompte." };
  }
  if (description.length > 1500) return { error: "La description est trop longue." };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Session expirée. Reconnectez-vous." };

  const { data: atelier } = await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle();
  if (!atelier) return { error: "Aucun atelier associé à votre compte." };

  const { data: client } = await supabase.from("clients").select("id").eq("id", clientId).eq("atelier_id", atelier.id).maybeSingle();
  if (!client) return { error: "Ce client n'appartient pas à votre atelier." };

  const { data: order, error } = await supabase.from("orders").insert({
    atelier_id: atelier.id, client_id: clientId, reference,
    description: description || null, total_amount: total,
    deposit_amount: deposit, due_date: dueDate || null, status: "pending"
  }).select("id").single();

  if (error || !order) return { error: "La commande n'a pas pu être enregistrée." };

  await supabase.from("order_status_history").insert({
    order_id: order.id, status: "pending", note: "Commande créée", changed_by: user.id
  });

  revalidatePath("/atelier/commandes");
  return { success: "Commande créée." };
}

export async function updateOrderStatus(formData: FormData): Promise<void> {
  const orderId = String(formData.get("order_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowed = ["pending", "in_progress", "ready", "delivered", "cancelled"];
  if (!orderId || !allowed.includes(status)) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: atelier } = await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle();
  if (!atelier) return;

  const { data: order } = await supabase.from("orders").update({ status }).eq("id", orderId).eq("atelier_id", atelier.id).select("id").maybeSingle();
  if (!order) return;
  await supabase.from("order_status_history").insert({ order_id: order.id, status, changed_by: user.id });
  revalidatePath("/atelier/commandes");
}
