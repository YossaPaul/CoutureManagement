"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AtelierSetupForm({ email }: { email: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      const { error } = await supabase.from("ateliers").insert({
        owner_id: user.id,
        name: name.trim(),
        phone: phone.trim() || null,
        email: email || null,
        address: address.trim() || null,
        currency: "XAF",
      });
      if (error) throw error;
      router.replace("/atelier");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de créer l'atelier. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="authForm" onSubmit={handleSubmit}>
    <label>Nom de l'atelier<input value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={100} placeholder="Ex. Atelier Élégance" /></label>
    <label>Téléphone professionnel <span className="muted">(facultatif)</span><input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+237 6…" /></label>
    <label>Adresse de l'atelier <span className="muted">(facultatif)</span><input value={address} onChange={e => setAddress(e.target.value)} maxLength={180} placeholder="Ville, quartier…" /></label>
    <div className="setupCurrency"><strong>Devise de travail</strong><span>XAF · Franc CFA</span></div>
    {message && <p className="authMessage" role="alert">{message}</p>}
    <button className="primary authSubmit" disabled={busy}>{busy ? "Création en cours…" : "Créer mon atelier"}</button>
  </form>;
}
