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
    const { data, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: false, user_metadata: { full_name: name },
    });
    if (error || !data.user) {
      console.warn("CoutureFlow signup could not create a pending account");
      return NextResponse.json({ error: "Impossible de créer ce compte. Vérifiez l'adresse e-mail ou connectez-vous si vous avez déjà un compte." }, { status: 400 });
    }

    const code = generateEmailOtp();
    const codeHash = hashEmailOtp(email, data.user.id, code);
    const { data: issueStatus, error: issueError } = await admin.rpc("issue_email_verification_code", {
      p_user_id: data.user.id, p_email: email, p_code_hash: codeHash,
    });
    if (issueError || issueStatus !== "ok") {
      console.error("Could not issue CoutureFlow verification code", issueError?.message || issueStatus);
      return NextResponse.json({ error: "Le compte a été créé, mais le code n'a pas pu être préparé. Utilisez le renvoi du code." }, { status: 503 });
    }

    await sendEmailOtp(email, code);
    return NextResponse.json({ ok: true, email }, { status: 201 });
  } catch (error) {
    console.error("CoutureFlow signup request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Le service d'inscription est momentanément indisponible. Réessayez." }, { status: 500 });
  }
}
