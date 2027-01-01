"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FinanceState = { error?: string; success?: string };

export async function recordPayment(_state: FinanceState, fd: FormData): Promise<FinanceState> {
  const orderId = String(fd.get("order_id") ?? "");
  const amount = Number(fd.get("amount"));
  const method = String(fd.get("method") ?? "cash");
  const allowedMethods = ["cash", "mobile_money", "bank_transfer", "other"];

  if (!orderId || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || !allowedMethods.includes(method)) {
    return { error: "Vérifiez le montant et le moyen de paiement." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Session expirée. Reconnectez-vous." };

  const { error } = await supabase.rpc("record_order_payment", {
    p_order_id: orderId,
    p_amount: amount,
    p_method: method
  });

  if (error) {
    if (error.message.includes("outstanding order balance")) {
      return { error: "Ce paiement dépasse le solde restant de la commande." };
    }
    return { error: "Impossible d'enregistrer le paiement. Vérifiez la commande et vos accès." };
  }

  revalidatePath("/atelier/finances");
  revalidatePath("/atelier/commandes");
  return { success: "Paiement enregistré." };
}

export async function recordExpense(_state: FinanceState, fd: FormData): Promise<FinanceState> {
  const label = String(fd.get("label") ?? "").trim();
  const category = String(fd.get("category") ?? "").trim();
  const amount = Number(fd.get("amount"));
  const spentAt = String(fd.get("spent_at") ?? "");

  if (label.length < 2 || label.length > 120 || !Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
    return { error: "Vérifiez le libellé et le montant de la dépense." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Session expirée. Reconnectez-vous." };

  const { data: atelier } = await supabase
    .from("ateliers")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!atelier) return { error: "Atelier introuvable." };

  const { error } = await supabase.from("expenses").insert({
    atelier_id: atelier.id,
    label,
    category: category || null,
    amount,
    spent_at: spentAt || new Date().toISOString().slice(0, 10)
  });

  if (error) return { error: "Impossible d'enregistrer la dépense." };

  revalidatePath("/atelier/finances");
  return { success: "Dépense enregistrée." };
}
