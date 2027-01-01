"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type MeasurementState = { error?: string; success?: string };

export async function saveMeasurements(_state: MeasurementState, formData: FormData): Promise<MeasurementState> {
  const clientId = String(formData.get("client_id") ?? "");
  const label = String(formData.get("label") ?? "Mesures principales").trim().slice(0,80);
  const keys = ["tour_poitrine","tour_taille","tour_hanches","longueur_manche","longueur_pantalon","carrure"];
  const measurements: Record<string, number> = {};
  for (const key of keys) {
    const raw = String(formData.get(key) ?? "").trim();
    if (raw) {
      const value = Number(raw);
      if (!Number.isFinite(value) || value <= 0 || value > 500) return { error: "Les mesures doivent être des nombres positifs raisonnables (en cm)." };
      measurements[key] = value;
    }
  }
  const notes = String(formData.get("notes") ?? "").trim().slice(0,1000);
  if (!clientId || Object.keys(measurements).length === 0) return { error: "Choisissez un client et renseignez au moins une mesure." };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: "Session expirée. Reconnectez-vous." };
  const { data: atelier } = await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle();
  if (!atelier) return { error: "Aucun atelier associé à votre compte." };
  const { data: client } = await supabase.from("clients").select("id").eq("id",clientId).eq("atelier_id",atelier.id).maybeSingle();
  if (!client) return { error: "Client introuvable dans cet atelier." };

  const { error } = await supabase.from("measurement_profiles").insert({
    client_id: clientId, label: label || "Mesures principales", measurements, notes: notes || null
  });
  if (error) return { error: "Impossible d'enregistrer les mesures." };
  revalidatePath("/atelier/mesures");
  return { success: "Fiche de mesures enregistrée." };
}
