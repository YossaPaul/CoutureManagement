"use server";

import { revalidatePath } from "next/cache";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";

export type ClientFormState = {
  error?: string;
  success?: string;
};

export async function createAtelierClient(
  _previousState: ClientFormState,
  formData: FormData
): Promise<ClientFormState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return { error: "Le nom doit contenir entre 2 et 120 caractères." };
  }
  if (phone.length > 30 || email.length > 254 || notes.length > 1000) {
    return { error: "Certains champs dépassent la longueur autorisée." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Adresse e-mail invalide." };
  }

  const { supabase, atelier } = await getActiveAtelier();
  if (!await hasAtelierPermission(supabase, atelier.id, "clients.write")) return { error: "Vous n’avez pas l’autorisation nécessaire pour cette opération." };
  const { error } = await supabase.from("clients").insert({
    atelier_id: atelier.id,
    full_name: fullName,
    phone: phone || null,
    email: email || null,
    notes: notes || null
  });

  if (error) {
    return { error: "Impossible d'enregistrer ce client. Vérifiez vos accès puis réessayez." };
  }

  revalidatePath("/atelier/clients");
  return { success: "Client ajouté avec succès." };
}
