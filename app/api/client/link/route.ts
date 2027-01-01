import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user || !user.email || !user.email_confirmed_at) {
      return NextResponse.json({ error: "Une session avec une adresse e-mail vérifiée est requise." }, { status: 401 });
    }
    const admin = createAdminClient();
    const { data, error: linkError } = await admin.rpc("link_verified_client_profiles", {
      p_user_id: user.id,
      p_email: user.email.toLowerCase(),
    });
    if (linkError) {
      console.error("Customer profile linking failed", linkError.message);
      return NextResponse.json({ error: "Impossible de synchroniser le dossier client." }, { status: 503 });
    }
    return NextResponse.json({ ok: true, linked: Number(data ?? 0) });
  } catch (error) {
    console.error("Customer profile linking request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Service momentanément indisponible." }, { status: 500 });
  }
}
