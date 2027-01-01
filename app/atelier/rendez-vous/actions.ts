"use server";
import { revalidatePath } from "next/cache";
import { getActiveAtelier } from "@/lib/atelier";

export async function markNotificationsRead() {
  const { supabase, atelier } = await getActiveAtelier();
  const { error } = await supabase.from("atelier_notifications").update({ read_at: new Date().toISOString() }).eq("atelier_id", atelier.id).is("read_at", null);
  if (error) throw new Error("Impossible de mettre à jour les notifications.");
  revalidatePath("/atelier/rendez-vous");
}

export async function updateAppointment(formData: FormData) {
  const requestId = String(formData.get("request_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const staffNote = String(formData.get("staff_note") ?? "").trim();
  if (!requestId || !["approved","rejected"].includes(status) || staffNote.length > 500) return;
  const { supabase } = await getActiveAtelier();
  const { error } = await supabase.rpc("update_appointment_request", {
    p_request_id: requestId, p_status: status, p_staff_note: staffNote || null,
  });
  if (error) throw new Error("Impossible de mettre à jour cette demande.");
  revalidatePath("/atelier/rendez-vous");
  revalidatePath("/portail-client");
}