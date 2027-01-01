"use server";

import { revalidatePath } from "next/cache";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";

export type FinanceState = { error?: string; success?: string };

export async function recordPayment(_state: FinanceState, fd: FormData): Promise<FinanceState> {
  const orderId = String(fd.get("order_id") ?? "");
  const amount = Number(fd.get("amount"));
  const method = String(fd.get("method") ?? "cash");
  const allowedMethods = ["cash", "mobile_money", "bank_transfer", "other"];
  if (!orderId || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || !allowedMethods.includes(method)) return { error: "Vérifiez le montant et le moyen de paiement." };

  const { supabase, atelier } = await getActiveAtelier();
  if (!await hasAtelierPermission(supabase, atelier.id, "finance.write")) return { error: "Vous n’avez pas l’autorisation d’effectuer cette opération financière." };
  const { data: order } = await supabase.from("orders").select("id").eq("id", orderId).eq("atelier_id", atelier.id).maybeSingle();
  if (!order) return { error: "Cette commande n'appartient pas à l'atelier sélectionné." };

  const { error } = await supabase.rpc("record_order_payment", { p_order_id: orderId, p_amount: amount, p_method: method });
  if (error) {
    if (error.message.includes("outstanding order balance")) return { error: "Ce paiement dépasse le solde restant de la commande." };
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
  if (label.length < 2 || label.length > 120 || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || category.length > 60) return { error: "Vérifiez le libellé et le montant de la dépense." };

  const { supabase, atelier } = await getActiveAtelier();
  if (!await hasAtelierPermission(supabase, atelier.id, "finance.write")) return { error: "Vous n’avez pas l’autorisation d’effectuer cette opération financière." };
  const { error } = await supabase.from("expenses").insert({
    atelier_id: atelier.id, label, category: category || null, amount,
    spent_at: spentAt || new Date().toISOString().slice(0, 10)
  });
  if (error) return { error: "Impossible d'enregistrer la dépense." };
  revalidatePath("/atelier/finances");
  return { success: "Dépense enregistrée." };
}
