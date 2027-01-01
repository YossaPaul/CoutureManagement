import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashEmailOtp } from "@/lib/auth/email-otp";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Adresse e-mail ou code invalide." }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: record, error: lookupError } = await admin.from("email_verification_codes")
      .select("user_id").eq("email", email).maybeSingle();
    if (lookupError || !record?.user_id) {
      return NextResponse.json({ error: "Code invalide ou expiré. Demandez un nouveau code." }, { status: 400 });
    }

    const codeHash = hashEmailOtp(email, record.user_id, code);
    const { data, error } = await admin.rpc("consume_email_verification_code", {
      p_email: email, p_code_hash: codeHash,
    });
    if (error) {
      console.error("OTP verification RPC failed", error.message);
      return NextResponse.json({ error: "La vérification est momentanément indisponible." }, { status: 503 });
    }

    const result = Array.isArray(data) ? data[0] : data;
    if (!result || result.status !== "ok" || !result.user_id) {
      const messages: Record<string, string> = {
        expired: "Ce code a expiré. Demandez-en un nouveau.",
        rate_limited: "Trop de tentatives. Demandez un nouveau code plus tard.",
        already_used: "Ce code a déjà été utilisé. Connectez-vous ou demandez un nouveau code.",
      };
      return NextResponse.json({ error: messages[result?.status] || "Code invalide. Vérifiez les six chiffres saisis." }, { status: 400 });
    }

    const { error: confirmError } = await admin.auth.admin.updateUserById(result.user_id, { email_confirm: true });
    if (confirmError) {
      console.error("Supabase user confirmation failed", confirmError.message);
      return NextResponse.json({ error: "Le code est correct, mais l'activation a échoué. Demandez un nouveau code." }, { status: 503 });
    }
    // A verified address can safely claim only unlinked client records with the exact same email.
    // This runs server-side with the service-role client, after successful OTP validation.
    const { error: linkError } = await admin.from("clients")
      .update({ user_id: result.user_id })
      .ilike("email", email)
      .or(`user_id.is.null,user_id.eq.${result.user_id}`);
    if (linkError) {
      console.error("Verified customer profile linking failed", linkError.message);
    }
    return NextResponse.json({ ok: true, message: "Adresse e-mail vérifiée. Vous pouvez maintenant vous connecter." });
  } catch (error) {
    console.error("CoutureFlow OTP verification failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "La vérification est momentanément indisponible." }, { status: 500 });
  }
}
