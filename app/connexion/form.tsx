"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "login") {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (/email not confirmed/i.test(error.message)) {
            router.push(`/verification-email?email=${encodeURIComponent(email.trim())}`);
            return;
          }
          throw error;
        }
        // Link legacy customer records even when middleware supplied a protected "next" URL.
        const linkResponse = await fetch("/api/client/link", { method: "POST" });
        if (!linkResponse.ok) throw new Error("Impossible de synchroniser votre espace client. Réessayez.");
        const next = new URLSearchParams(window.location.search).get("next");
        if (next?.startsWith("/") && !next.startsWith("//")) {
          router.replace(next);
        } else {
          const { data: portalData, error: portalError } = await supabase.rpc("get_client_portal_data");
          if (portalError) throw new Error("Impossible de charger votre espace. Réessayez.");
          const hasClientProfile = Array.isArray((portalData as { clients?: unknown[] } | null)?.clients)
            && ((portalData as { clients: unknown[] }).clients.length > 0);
          router.replace(hasClientProfile ? "/portail-client" : "/atelier");
        }
        router.refresh();
      } else {
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email: email.trim(), password }),
        });
        const result = await response.json();
        if (!response.ok && !result.accountCreated) throw new Error(result.error || "Impossible de créer le compte.");
        router.push(`/verification-email?email=${encodeURIComponent(email.trim())}`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="authForm" onSubmit={handleSubmit}>
    <div className="authTabs">
      <button type="button" className={mode === "login" ? "selected" : ""} onClick={() => {setMode("login");setMessage("");}}>Connexion</button>
      <button type="button" className={mode === "signup" ? "selected" : ""} onClick={() => {setMode("signup");setMessage("");}}>Créer un compte</button>
    </div>
    {mode === "signup" && <label>Nom complet<input value={name} onChange={e=>setName(e.target.value)} autoComplete="name" required placeholder="Votre nom" /></label>}
    <label>Adresse e-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required placeholder="nom@exemple.com" /></label>
    <label>Mot de passe<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required placeholder="8 caractères minimum" /></label>
    {message && <p className="authMessage authMessageError" role="alert">{message}</p>}
    <button className="primary authSubmit" disabled={busy}>{busy ? "Veuillez patienter…" : mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
    <p className="authSwitch">{mode === "login" ? "Nouveau sur CoutureFlow ?" : "Vous avez déjà un compte ?"} <button type="button" onClick={()=>{setMode(mode === "login" ? "signup" : "login");setMessage("");}}>{mode === "login" ? "Créer un compte" : "Se connecter"}</button></p>
  </form>;
}
