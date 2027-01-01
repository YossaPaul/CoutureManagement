import "server-only";
import { createHmac, randomInt } from "node:crypto";

function getOtpSecret() {
  const secret = process.env.EMAIL_OTP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("EMAIL_OTP_SECRET_MISSING");
  return secret;
}

export function generateEmailOtp() {
  return randomInt(100000, 1000000).toString();
}

export function hashEmailOtp(email: string, userId: string, code: string) {
  return createHmac("sha256", getOtpSecret())
    .update(email.toLowerCase() + ":" + userId + ":" + code)
    .digest("hex");
}

export async function sendEmailOtp(email: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY_MISSING");
  const from = process.env.RESEND_FROM_EMAIL || "CoutureFlow <onboarding@resend.dev>";
  const html = '<!doctype html><html lang="fr"><body style="margin:0;padding:32px 16px;background:#f5f3ef;font-family:Arial,sans-serif;color:#24221f"><main style="max-width:480px;margin:0 auto;padding:32px;background:#fff;border-radius:16px"><p style="font-size:12px;letter-spacing:2px;color:#8b7355;font-weight:bold">COUTUREFLOW</p><h1 style="font-size:24px">Confirmez votre adresse e-mail</h1><p>Voici votre code de vérification :</p><p style="font-size:34px;letter-spacing:10px;font-weight:bold;padding:18px 0;color:#24221f">' + code + '</p><p>Ce code expire dans 10 minutes et ne peut être utilisé qu’une seule fois.</p><p style="font-size:13px;color:#777">Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.</p></main></body></html>';
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Votre code de vérification CoutureFlow",
      html,
      text: "Votre code de vérification CoutureFlow est : " + code + ". Il expire dans 10 minutes et ne peut être utilisé qu'une seule fois.",
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error("Resend email delivery failed", response.status, body.slice(0, 500));
    throw new Error("RESEND_DELIVERY_FAILED");
  }
}
