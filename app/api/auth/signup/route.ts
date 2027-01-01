import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateEmailOtp, hashEmailOtp, sendEmailOtp } from "@/lib/auth/email-otp";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 72) {
      return NextResponse.json({ error: "Vérifiez les informations saisies (mot de passe : 8 caractères minimum)." }, { status: 400 });
    }

    const admin = createAdminClient();
    let userId: string | null = null;
    const { data, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: false, user_metadata: { full_name: name },
    });

    if (!error && data.user) {
      userId = data.user.id;
    } else {
      // Support pending accounts created before the Resend-only flow was installed.
      const { data: listed } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const pending = listed?.users.find(user => user.email?.toLowerCase() === email && !user.email_confirmed_at);
      if (!pending) {
        return NextResponse.json({ error: "Impossible de créer ce compte. Vérifiez l'adresse e-mail ou connectez-vous si vous avez déjà un compte." }, { status: 400 });
      }
      userId = pending.id;
    }

    const code = generateEmailOtp();
    const codeHash = hashEmailOtp(email, userId, code);
    const { data: issueStatus, error: issueError } = await admin.rpc("issue_email_verification_code", {
      p_user_id: userId, p_email: email, p_code_hash: codeHash,
    });
    if (issueError || issueStatus !== "ok") {
      const message = issueStatus === "cooldown" ? "Un code vient d'être envoyé. Patientez une minute avant de réessayer."
        : issueStatus === "rate_limited" ? "Limite de renvoi atteinte. Réessayez dans une heure."
        : "Le code n'a pas pu être préparé. Réessayez dans un instant.";
      return NextResponse.json({ error: message }, { status: 429 });
    }

    try {
      await sendEmailOtp(email, code);
    } catch {
      return NextResponse.json({ error: "Le compte est prêt, mais l'e-mail n'a pas pu être envoyé. Ouvrez la page de vérification et utilisez « Renvoyer le code »." , accountCreated: true }, { status: 503 });
    }
    return NextResponse.json({ ok: true, email }, { status: 201 });
  } catch (error) {
    console.error("CoutureFlow signup request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Le service d'inscription est momentanément indisponible. Réessayez." }, { status: 500 });
  }
}
