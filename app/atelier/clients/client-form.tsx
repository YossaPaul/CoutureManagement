"use client";

import { useActionState } from "react";
import { createAtelierClient, type ClientFormState } from "./actions";

const initialState: ClientFormState = {};

export default function ClientForm() {
  const [state, formAction, pending] = useActionState(createAtelierClient, initialState);

  return (
    <form action={formAction} className="clientForm">
      <label>Nom complet *
        <input name="full_name" required minLength={2} maxLength={120} placeholder="Ex. Marie Ngono" />
      </label>
      <div className="clientFormGrid">
        <label>Téléphone
          <input name="phone" type="tel" maxLength={30} placeholder="+237 6XX XXX XXX" />
        </label>
        <label>E-mail
          <input name="email" type="email" maxLength={254} placeholder="client@exemple.com" />
        </label>
      </div>
      <label>Notes
        <textarea name="notes" maxLength={1000} rows={3} placeholder="Préférences ou informations utiles…" />
      </label>
      {state.error && <p className="formError" role="alert">{state.error}</p>}
      {state.success && <p className="formSuccess" role="status">{state.success}</p>}
      <button className="primary" type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Ajouter le client"}
      </button>
    </form>
  );
}
