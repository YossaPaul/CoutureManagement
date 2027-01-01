"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function VerificationForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: "signup",
      });
      if (verifyError) throw verifyError;
      router.replace("/atelier");
      router.refresh();
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Code invalide ou expiré. Demandez un nouveau code.");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    if (!email.trim() || resendIn > 0 || busy) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
      });
      if (resendError) throw resendError;
      setResendIn(60);
      setMessage("Un nouveau code vient d'être envoyé. Vérifiez aussi vos courriers indésirables.");
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Impossible de renvoyer le code pour le moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="authForm" onSubmit={verify}>
      <label>
        Adresse e-mail
        <input
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          autoComplete="email"
          required
          placeholder="nom@exemple.com"
        />
      </label>
      <label>
        Code de vérification
        <input
          className="verificationCodeInput"
          type="text"
          value={token}
          onChange={event => setToken(event.target.value.replace(/\\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          minLength={6}
          maxLength={6}
          required
          placeholder="000000"
          aria-describedby="verification-help"
        />
      </label>
      <p className="verificationHelp" id="verification-help">
        Saisissez les 6 chiffres envoyés à votre adresse e-mail.
      </p>
      {message && <p className={error ? "authMessage authMessageError" : "authMessage"} role={error ? "alert" : "status"}>{message}</p>}
      <button className="primary authSubmit" disabled={busy || token.length !== 6}>
        {busy ? "Vérification…" : "Vérifier mon adresse"}
      </button>
      <div className="verificationResend">
        <span>Vous n'avez pas reçu le code ?</span>
        <button type="button" onClick={resendCode} disabled={busy || resendIn > 0 || !email.trim()}>
          {resendIn > 0 ? `Renvoyer dans ${resendIn}s` : "Renvoyer le code"}
        </button>
      </div>
      <p className="authSwitch"><a href="/connexion">Retour à la connexion</a></p>
    </form>
  );
}
