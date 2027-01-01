import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/app/atelier/sign-out";
import AppointmentForm from "./appointment-form";

export const metadata = { title: "Mon espace client | CoutureFlow" };

type PortalOrder = {
  id: string;
  reference: string;
  description: string | null;
  status: string;
  due_date: string | null;
  created_at: string;
  history: { status: string; created_at: string }[];
};
type PortalMeasurement = {
  label: string;
  measurements: Record<string, unknown>;
  created_at: string;
};
type PortalAppointment = { id: string; requested_at: string; note: string | null; status: string; staff_note: string | null; created_at: string };
type PortalClient = {
  client_id: string;
  client_name: string;
  atelier_name: string;
  orders: PortalOrder[];
  measurements: PortalMeasurement[];
  appointments: PortalAppointment[];
};

const appointmentLabels: Record<string,string> = { pending:"En attente", approved:"Acceptée", rejected:"Refusée", cancelled:"Annulée" };
const labels: Record<string, string> = {
  pending: "En attente", confirmed: "Confirmée", in_progress: "En confection",
  fitting: "Essayage", ready: "Prête", delivered: "Livrée", cancelled: "Annulée",
};

function dateTime(value: string) { return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Douala" }).format(new Date(value)); }

function date(value: string | null) {
  if (!value) return "À confirmer";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(value));
}

export default async function ClientPortalPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/connexion?next=/portail-client");

  const { data, error } = await supabase.rpc("get_client_portal_data");
  if (error) {
    return <main className="content"><section className="panel"><h1 className="heading">Espace client indisponible</h1><p className="sub">Nous ne pouvons pas charger vos informations pour le moment.</p></section></main>;
  }
  const clients = ((data as { clients?: PortalClient[] } | null)?.clients ?? []);
  const orders = clients.flatMap(client => client.orders.map(order => ({ ...order, atelier_name: client.atelier_name })));
  const activeOrders = orders.filter(order => !["delivered", "cancelled"].includes(order.status));

  return <main className="content">
    <div className="headrow">
      <div><p className="eyebrow">VOTRE ESPACE PERSONNEL</p><h1 className="heading">Bonjour {user.user_metadata?.full_name || user.email?.split("@")[0] || "et bienvenue"}</h1><p className="sub">Retrouvez vos commandes et leur avancement auprès de vos ateliers.</p></div>
      <SignOutButton />
    </div>
    {clients.length === 0 ? <section className="panel">
      <h2>Votre espace est prêt à être associé</h2>
      <p className="sub">Aucune fiche client n’est encore associée à cette adresse e-mail. Vérifiez que l’atelier a enregistré la même adresse que celle de votre compte CoutureFlow, puis contactez-le si nécessaire.</p>
    </section> : <>
      <div className="stats">
        <section className="stat"><span className="statlabel">Commandes au total</span><div className="statvalue">{orders.length}</div><span className="statfoot">Toutes vos commandes</span></section>
        <section className="stat"><span className="statlabel">En cours</span><div className="statvalue">{activeOrders.length}</div><span className="statfoot">Travaux en préparation</span></section>
        <section className="stat"><span className="statlabel">Ateliers associés</span><div className="statvalue">{new Set(clients.map(client => client.atelier_name)).size}</div><span className="statfoot">Vos espaces de confection</span></section>
        <section className="stat"><span className="statlabel">Fiches de mesures</span><div className="statvalue">{clients.reduce((sum, client) => sum + client.measurements.length, 0)}</div><span className="statfoot">Consultables ci-dessous</span></section>
      </div>
      <section className="panel">
        <div className="panelhead"><h2>Mes commandes</h2><span className="pill">{orders.length} commande(s)</span></div>
        {orders.length ? <div className="tablewrap"><table><thead><tr><th>Référence</th><th>Atelier</th><th>Avancement</th><th>Livraison prévue</th></tr></thead>
          <tbody>{orders.map(order => <tr key={order.id}><td><strong>{order.reference}</strong>{order.description && <><br/><span className="muted">{order.description}</span></>}</td><td>{order.atelier_name}</td><td><span className={order.status === "delivered" ? "status done" : "status"}>{labels[order.status] ?? "En traitement"}</span><details className="portalTimeline"><summary>Historique</summary><ol>{order.history.map((item,index)=><li key={index}>{labels[item.status] ?? "Mise à jour"} <span className="muted">· {date(item.created_at)}</span></li>)}</ol></details></td><td>{date(order.due_date)}</td></tr>)}</tbody></table></div> : <p className="emptyhint">Aucune commande n’est encore enregistrée.</p>}
      </section>
      <section className="panel" style={{marginTop:18}}>
        <div className="panelhead"><h2>Mes rendez-vous</h2><span className="pill">{clients.reduce((sum,client)=>sum+client.appointments.length,0)} demande(s)</span></div>
        <AppointmentForm clients={clients}/>
        {clients.some(client=>client.appointments.length) ? <div className="portalAppointmentList">{clients.flatMap(client=>client.appointments.map(item=><article key={item.id}><strong>{client.atelier_name}</strong><p className="muted">{dateTime(item.requested_at)} · {appointmentLabels[item.status] ?? item.status}</p>{item.note && <p>{item.note}</p>}{item.staff_note && <p className="muted">Réponse de l’atelier : {item.staff_note}</p>}</article>))}</div> : <p className="emptyhint">Vous n’avez pas encore de demande de rendez-vous.</p>}
      </section>
      <section className="panel" style={{marginTop:18}}>
        <div className="panelhead"><h2>Mes mensurations</h2></div>
        {clients.some(client => client.measurements.length) ? clients.map(client => client.measurements.map((profile,index)=><div className="portalMeasure" key={client.client_id+"-"+index}><div><strong>{profile.label}</strong><p className="muted">{client.atelier_name} · {date(profile.created_at)}</p></div><div className="measurementGrid">{Object.entries(profile.measurements ?? {}).map(([key,value])=><div key={key}><span className="muted">{key.replaceAll("_"," ")}</span><strong>{String(value)} cm</strong></div>)}</div></div>)) : <p className="emptyhint">Aucune mensuration n’est disponible pour le moment. Votre atelier pourra les ajouter à votre dossier.</p>}
      </section>
    </>}
    <p className="authFoot">Vos informations sont accessibles uniquement avec votre compte vérifié.</p>
    <p><Link className="secondaryLink" href="/">Retour à l’accueil</Link></p>
  </main>;
}
