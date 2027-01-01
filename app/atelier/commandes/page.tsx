import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";
import OrderForm from "./order-form";
import { updateOrderStatus } from "./actions";

export const metadata = { title: "Commandes | CoutureFlow" };
const statusLabels: Record<string, string> = {
  pending: "En attente", confirmed: "Confirmée", in_progress: "En confection",
  fitting: "Essayage", ready: "Prête", delivered: "Livrée", cancelled: "Annulée"
};

export default async function OrdersPage() {
  const { supabase, atelier } = await getActiveAtelier();
  if (!await hasAtelierPermission(supabase, atelier.id, "orders.read")) redirect("/atelier");
  const [{ data: clients }, { data: orders, error }] = await Promise.all([
    supabase.from("clients").select("id,full_name").eq("atelier_id", atelier.id).order("full_name"),
    supabase.from("orders").select("id,reference,status,total_amount,deposit_amount,due_date,created_at,clients(full_name)")
      .eq("atelier_id", atelier.id).order("created_at", { ascending: false })
  ]);

  return <main className="content">
    <div className="headrow">
      <div><p className="eyebrow">PRODUCTION</p><h1 className="heading">Commandes</h1><p className="sub">Suivez les travaux de votre atelier {atelier.name}.</p></div>
      <Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link>
    </div>
    <div className="clientLayout">
      <section className="panel">
        <div className="panelhead"><h2>Suivi des commandes</h2><span className="pill">{orders?.length ?? 0} commande(s)</span></div>
        {error ? <p className="formError">Impossible de charger les commandes.</p> : orders?.length ? <div className="tablewrap">
          <table><thead><tr><th>Référence / client</th><th>Livraison</th><th>Montant</th><th>Statut</th></tr></thead>
          <tbody>{orders.map((o: any) => <tr key={o.id}>
            <td><strong>{o.reference}</strong><br/><span className="muted">{o.clients?.full_name ?? "Client"}</span></td>
            <td>{o.due_date ?? "—"}</td>
            <td>{Number(o.total_amount).toLocaleString("fr-FR")} XAF<br/><span className="muted">Acompte : {Number(o.deposit_amount).toLocaleString("fr-FR")}</span></td>
            <td><form action={updateOrderStatus} className="inlineStatus">
              <input type="hidden" name="order_id" value={o.id}/>
              <select name="status" defaultValue={o.status} aria-label={"Statut de "+o.reference}>
                {Object.entries(statusLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
              </select><button className="smallSave" type="submit">OK</button>
            </form></td>
          </tr>)}</tbody></table>
        </div> : <p className="emptyhint">Aucune commande enregistrée.</p>}
      </section>
      <section className="panel"><div className="panelhead"><h2>Nouvelle commande</h2></div><OrderForm clients={clients ?? []}/></section>
    </div>
  </main>;
}
