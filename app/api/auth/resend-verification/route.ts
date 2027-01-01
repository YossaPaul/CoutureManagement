import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateEmailOtp, hashEmailOtp, sendEmailOtp } from "@/lib/auth/email-otp";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: record, error: lookupError } = await admin.from("email_verification_codes")
      .select("user_id").eq("email", email).maybeSingle();

    let userId: string | null = lookupError ? null : record?.user_id || null;
    if (!userId) {
      // Also support users who signed up before the Resend OTP migration.
      const { data: listed } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const pending = listed?.users.find(user => user.email?.toLowerCase() === email && !user.email_confirmed_at);
      userId = pending?.id || null;
    }

    // Keep the response generic to avoid disclosing account existence.
    if (!userId) {
      return NextResponse.json({ ok: true, message: "Si un compte en attente existe pour cette adresse, un nouveau code sera envoyé." });
    }

    const { data: userResult } = await admin.auth.admin.getUserById(userId);
    if (!userResult.user || userResult.user.email_confirmed_at) {
      return NextResponse.json({ ok: true, message: "Si un compte en attente existe pour cette adresse, un nouveau code sera envoyé." });
    }

    const code = generateEmailOtp();
    const codeHash = hashEmailOtp(email, userId, code);
    const { data: issueStatus, error: issueError } = await admin.rpc("issue_email_verification_code", {
      p_user_id: userId, p_email: email, p_code_hash: codeHash,
    });
    if (issueError || issueStatus !== "ok") {
      const message = issueStatus === "cooldown"
        ? "Patientez une minute avant de demander un nouveau code."
        : issueStatus === "rate_limited"
          ? "Limite de renvoi atteinte. Réessayez dans une heure."
          : "Impossible de préparer un nouveau code pour le moment.";
      return NextResponse.json({ error: message }, { status: 429 });
    }

    await sendEmailOtp(email, code);
    return NextResponse.json({ ok: true, message: "Un nouveau code a été envoyé si cette adresse est autorisée à recevoir les e-mails de test." });
  } catch (error) {
    console.error("CoutureFlow OTP resend failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Impossible de renvoyer le code pour le moment." }, { status: 500 });
  }
}
