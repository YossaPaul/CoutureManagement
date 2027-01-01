"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function VerificationForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Code invalide.");
      setMessage(result.message || "Adresse vérifiée. Vous pouvez vous connecter.");
      setCode("");
      window.setTimeout(() => router.replace("/connexion?verified=1"), 1200);
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "La vérification a échoué.");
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
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Impossible de renvoyer le code.");
      setResendIn(60);
      setMessage(result.message || "Si un compte en attente existe, un nouveau code sera envoyé.");
    } catch (cause) {
      setError(true);
      setMessage(cause instanceof Error ? cause.message : "Impossible de renvoyer le code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="authForm">
      <form onSubmit={submitCode}>
        <label>
          Adresse e-mail
          <input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" required placeholder="nom@exemple.com" />
        </label>
        <label>
          Code à 6 chiffres
          <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
            value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            required placeholder="000000" />
        </label>
        {message && <p className={error ? "authMessage authMessageError" : "authMessage"} role={error ? "alert" : "status"}>{message}</p>}
        <button className="primary authSubmit" disabled={busy || code.length !== 6}>
          {busy ? "Vérification…" : "Vérifier mon adresse"}
        </button>
      </form>
      <button type="button" className="authSubmit" onClick={resendCode} disabled={busy || resendIn > 0 || !email.trim()}>
        {busy ? "Veuillez patienter…" : resendIn > 0 ? `Renvoyer dans ${resendIn}s` : "Renvoyer le code"}
      </button>
      <p className="authSwitch"><a href="/connexion">Retour à la connexion</a></p>
    </div>
  );
}
