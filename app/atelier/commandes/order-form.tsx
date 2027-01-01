"use client";

import { useActionState } from "react";
import { createOrder, type OrderState } from "./actions";

type ClientOption = { id: string; full_name: string };
const initial: OrderState = {};

export default function OrderForm({ clients }: { clients: ClientOption[] }) {
  const [state, action, pending] = useActionState(createOrder, initial);

  return (
    <form action={action} className="clientForm">
      <label>
        Client *
        <select name="client_id" required defaultValue="">
          <option value="" disabled>Choisir un client</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>{client.full_name}</option>
          ))}
        </select>
      </label>
      <label>
        Référence de la commande *
        <input name="reference" required minLength={2} maxLength={60} placeholder="Ex. CF-2027-001" />
      </label>
      <label>
        Description
        <textarea name="description" rows={3} maxLength={1500} placeholder="Tenue, tissu, détails de confection…" />
      </label>
      <div className="clientFormGrid">
        <label>
          Prix total (XAF) *
          <input name="total_amount" type="number" min="0" max="100000000" step="1" required />
        </label>
        <label>
          Acompte (XAF)
          <input name="deposit_amount" type="number" min="0" max="100000000" step="1" defaultValue="0" />
        </label>
      </div>
      <label>
        Moyen de paiement de l'acompte
        <select name="initial_payment_method" defaultValue="cash">
          <option value="cash">Espèces</option>
          <option value="mobile_money">Mobile Money</option>
          <option value="bank_transfer">Virement</option>
          <option value="other">Autre</option>
        </select>
      </label>
      <label>
        Date de livraison prévue
        <input name="due_date" type="date" />
      </label>
      {state.error && <p className="formError" role="alert">{state.error}</p>}
      {state.success && <p className="formSuccess" role="status">{state.success}</p>}
      <button className="primary" type="submit" disabled={pending || clients.length === 0}>
        {pending ? "Enregistrement…" : "Créer la commande"}
      </button>
      {clients.length === 0 && <p className="emptyhint">Ajoutez d'abord un client pour créer une commande.</p>}
    </form>
  );
}
