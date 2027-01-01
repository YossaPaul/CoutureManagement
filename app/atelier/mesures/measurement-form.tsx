"use client";

import { useActionState } from "react";
import { saveMeasurements, type MeasurementState } from "./actions";

type ClientOption = { id: string; full_name: string };
const initial: MeasurementState = {};

export default function MeasurementForm({ clients }: { clients: ClientOption[] }) {
  const [state, action, pending] = useActionState(saveMeasurements, initial);
  const fields = [
    ["tour_poitrine","Tour de poitrine"],["tour_taille","Tour de taille"],
    ["tour_hanches","Tour de hanches"],["longueur_manche","Longueur de manche"],
    ["longueur_pantalon","Longueur de pantalon"],["carrure","Carrure"]
  ];
  return <form action={action} className="clientForm">
    <label>Client *
      <select name="client_id" required defaultValue=""><option value="" disabled>Choisir un client</option>
        {clients.map(c=><option key={c.id} value={c.id}>{c.full_name}</option>)}
      </select>
    </label>
    <label>Nom de la fiche<input name="label" maxLength={80} defaultValue="Mesures principales"/></label>
    <div className="measurementGrid">{fields.map(([name,label])=><label key={name}>{label} (cm)
      <input name={name} type="number" min="0.1" max="500" step="0.1" placeholder="—"/>
    </label>)}</div>
    <label>Notes<textarea name="notes" rows={2} maxLength={1000}/></label>
    {state.error && <p className="formError" role="alert">{state.error}</p>}
    {state.success && <p className="formSuccess" role="status">{state.success}</p>}
    <button className="primary" type="submit" disabled={pending || clients.length===0}>{pending?"Enregistrement…":"Enregistrer les mesures"}</button>
    {clients.length===0 && <p className="emptyhint">Ajoutez d'abord un client.</p>}
  </form>;
}
