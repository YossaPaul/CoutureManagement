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
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (/email not confirmed/i.test(error.message)) {
            router.push(`/verification-email?email=${encodeURIComponent(email.trim())}`);
            return;
          }
          throw error;
        }
        const next = new URLSearchParams(window.location.search).get("next");
        router.replace(next?.startsWith("/") && !next.startsWith("//") ? next : "/atelier");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/confirm?next=%2Fatelier`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace("/atelier");
          router.refresh();
        } else {
          router.push(`/verification-email?email=${encodeURIComponent(email.trim())}`);
        }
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
