import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user || !user.email_confirmed_at) {
      return NextResponse.json({ error: "Connectez-vous avec une adresse e-mail vérifiée." }, { status: 401 });
    }
    const body = await request.json();
    const clientId = typeof body.clientId === "string" ? body.clientId : "";
    const requestedAt = typeof body.requestedAt === "string" ? new Date(body.requestedAt) : null;
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (!clientId || !requestedAt || Number.isNaN(requestedAt.getTime()) || note.length > 500) {
      return NextResponse.json({ error: "Vérifiez les informations saisies." }, { status: 400 });
    }
    const { data, error } = await supabase.rpc("create_client_appointment_request", {
      p_client_id: clientId, p_requested_at: requestedAt.toISOString(), p_note: note || null,
    });
    if (error) {
      const message = error.message.includes("Requested date")
        ? "Choisissez une date comprise entre une heure et 90 jours à partir de maintenant."
        : error.message.includes("Appointment request limit")
          ? "Vous avez déjà envoyé trois demandes au cours des dernières 24 heures. Réessayez plus tard."
          : "Impossible d'envoyer la demande. Vérifiez votre dossier client.";
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, id: data });
  } catch {
    return NextResponse.json({ error: "Service momentanément indisponible." }, { status: 500 });
  }
}