"use client";

import { useActionState } from "react";
import { recordExpense, recordPayment, type FinanceState } from "./actions";

const initial: FinanceState = {};
type OrderOption = { id: string; reference: string; total_amount: number; deposit_amount: number };

export function PaymentForm({ orders }: { orders: OrderOption[] }) {
  const [state, action, pending] = useActionState(recordPayment, initial);

  return (
    <form action={action} className="clientForm">
      <label>
        Commande *
        <select name="order_id" required defaultValue="">
          <option value="" disabled>Choisir une commande</option>
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.reference} — solde {(Number(order.total_amount) - Number(order.deposit_amount)).toLocaleString("fr-FR")} XAF
            </option>
          ))}
        </select>
      </label>
      <label>
        Montant reçu (XAF) *
        <input name="amount" type="number" min="1" step="1" required />
      </label>
      <label>
        Moyen de paiement
        <select name="method" defaultValue="cash">
          <option value="cash">Espèces</option>
          <option value="mobile_money">Mobile Money</option>
          <option value="bank_transfer">Virement</option>
          <option value="other">Autre</option>
        </select>
      </label>
      {state.error && <p className="formError">{state.error}</p>}
      {state.success && <p className="formSuccess">{state.success}</p>}
      <button className="primary" disabled={pending || orders.length === 0}>
        {pending ? "Enregistrement…" : "Enregistrer le paiement"}
      </button>
    </form>
  );
}

export function ExpenseForm({ atelierId }: { atelierId: string }) {
  const [state, action, pending] = useActionState(recordExpense, initial);

  return (
    <form action={action} className="clientForm">
      <input type="hidden" name="atelier_id" value={atelierId} />
      <label>Libellé *<input name="label" required minLength={2} maxLength={120} placeholder="Achat de tissu…" /></label>
      <label>Catégorie<input name="category" maxLength={60} placeholder="Fournitures, transport…" /></label>
      <label>Montant (XAF) *<input name="amount" type="number" min="1" step="1" required /></label>
      <label>Date<input name="spent_at" type="date" /></label>
      {state.error && <p className="formError">{state.error}</p>}
      {state.success && <p className="formSuccess">{state.success}</p>}
      <button className="primary" disabled={pending}>
        {pending ? "Enregistrement…" : "Ajouter la dépense"}
      </button>
    </form>
  );
}
