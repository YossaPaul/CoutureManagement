import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const allowedTypes: EmailOtpType[] = ["invite", "signup", "recovery", "email", "email_change"];

function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/atelier";
  return value;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/connexion?error=expired_link", request.url));
    }
  } else if (tokenHash && type && allowedTypes.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) {
      return NextResponse.redirect(new URL("/connexion?error=expired_link", request.url));
    }
  } else {
    return NextResponse.redirect(new URL("/connexion?error=invalid_link", request.url));
  }

  // Only the invitation callback attempts membership activation. The SQL function
  // independently verifies the signed-in user's email and pending invitation.
  if (type === "invite" || next === "/atelier/equipe") {
    const { error } = await supabase.rpc("accept_atelier_invitation");
    if (error) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL("/connexion?error=invite_acceptance", request.url));
    }
  }

  return NextResponse.redirect(new URL(next, request.url));
}
