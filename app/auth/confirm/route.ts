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
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(url.searchParams.get("next"));

  if (!tokenHash || !type || !allowedTypes.includes(type)) {
    return NextResponse.redirect(new URL("/connexion?error=invalid_link", request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

  if (error) {
    return NextResponse.redirect(new URL("/connexion?error=expired_link", request.url));
  }

  if (type === "invite") {
    const { error: acceptError } = await supabase.rpc("accept_atelier_invitation");
    if (acceptError) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL("/connexion?error=invite_acceptance", request.url));
    }
  }

  return NextResponse.redirect(new URL(next, request.url));
}
