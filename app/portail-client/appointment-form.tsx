"use client";
import { useState } from "react";

type ClientOption = { client_id: string; client_name: string; atelier_name: string };
export default function AppointmentForm({ clients }: { clients: ClientOption[] }) {
  const [clientId,setClientId] = useState(clients[0]?.client_id ?? "");
  const [requestedAt,setRequestedAt] = useState("");
  const [note,setNote] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/client/appointments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientId,requestedAt,note})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Impossible d'envoyer la demande.");
      setMessage("Votre demande a été envoyée à l'atelier.");
      setRequestedAt(""); setNote("");
      window.location.reload();
    } catch(error) { setMessage(error instanceof Error ? error.message : "Une erreur est survenue."); }
    finally { setBusy(false); }
  }
  if (!clients.length) return <p className="emptyhint">Associez d'abord votre compte à une fiche client pour demander un rendez-vous.</p>;
  return <form onSubmit={submit} className="stackForm">
    {clients.length>1 && <label>Atelier / dossier<select value={clientId} onChange={e=>setClientId(e.target.value)}>{clients.map(c=><option key={c.client_id} value={c.client_id}>{c.atelier_name} · {c.client_name}</option>)}</select></label>}
    <label>Date et heure souhaitées<input type="datetime-local" required value={requestedAt} onChange={e=>setRequestedAt(e.target.value)}/></label>
    <label>Précisions (facultatif)<textarea rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="Ex. : essayage, prise de mesures…"/></label>
    <button className="primaryButton" type="submit" disabled={busy || !requestedAt}>{busy?"Envoi…":"Demander un rendez-vous"}</button>
    {message && <p className="sub" role="status">{message}</p>}
  </form>;
}