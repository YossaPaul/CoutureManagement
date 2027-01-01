"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function VerificationForm({ initialEmail }: { initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  async function resendEmail() {
    if (!email.trim() || resendIn > 0 || busy) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=%2Fatelier`,
        },
      });
      if (resendError) throw resendError;
      setResendIn(60);
      setMessage("Un nouvel e-mail de confirmation a été demandé. Vérifiez votre boîte de réception et vos courriers indésirables.");
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Impossible de renvoyer l'e-mail pour le moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="authForm" onSubmit={event => { event.preventDefault(); void resendEmail(); }}>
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
      {message && <p className={error ? "authMessage authMessageError" : "authMessage"} role={error ? "alert" : "status"}>{message}</p>}
      <button className="primary authSubmit" disabled={busy || resendIn > 0 || !email.trim()}>
        {busy ? "Envoi en cours…" : resendIn > 0 ? `Patienter ${resendIn}s` : "Renvoyer l'e-mail de confirmation"}
      </button>
      <p className="authSwitch"><a href="/connexion">Retour à la connexion</a></p>
    </form>
  );
}
