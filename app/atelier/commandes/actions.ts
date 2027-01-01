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
  const paymentMethod = String(formData.get("initial_payment_method") ?? "cash");
  const dueDate = String(formData.get("due_date") ?? "").trim();
  const allowedMethods = ["cash", "mobile_money", "bank_transfer", "other"];

  if (!clientId || reference.length < 2 || reference.length > 60) {
    return { error: "Sélectionnez un client et indiquez une référence valide." };
  }
  if (!Number.isFinite(total) || total < 0 || !Number.isFinite(deposit) || deposit < 0 || deposit > total || total > 100000000) {
    return { error: "Vérifiez le montant total et l'acompte." };
  }
  if (description.length > 1500 || (deposit > 0 && !allowedMethods.includes(paymentMethod))) {
    return { error: "Vérifiez la description et le moyen de paiement de l'acompte." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Session expirée. Reconnectez-vous." };

  const { error } = await supabase.rpc("create_order_with_initial_payment", {
    p_client_id: clientId,
    p_reference: reference,
    p_description: description || null,
    p_total_amount: total,
    p_initial_payment: deposit,
    p_payment_method: paymentMethod,
    p_due_date: dueDate || null
  });

  if (error) {
    return { error: "La commande n'a pas pu être enregistrée. Vérifiez le client et les montants." };
  }

  revalidatePath("/atelier/commandes");
  revalidatePath("/atelier/finances");
  return { success: "Commande créée." };
}

export async function updateOrderStatus(formData: FormData): Promise<void> {
  const orderId = String(formData.get("order_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowed = ["pending", "confirmed", "in_progress", "fitting", "ready", "delivered", "cancelled"];
  if (!orderId || !allowed.includes(status)) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.rpc("update_order_status_with_history", {
    p_order_id: orderId,
    p_status: status,
    p_note: null
  });

  if (error) return;
  revalidatePath("/atelier/commandes");
}
