import Link from "next/link";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";
import { markNotificationsRead, updateAppointment } from "./actions";

export const metadata = { title: "Rendez-vous | CoutureFlow" };
const statusLabels: Record<string,string> = { pending:"En attente",approved:"Acceptée",rejected:"Refusée",cancelled:"Annulée" };
function formatDate(value:string) { return new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Douala"}).format(new Date(value)); }

export default async function AppointmentsPage() {
  const { supabase, atelier } = await getActiveAtelier();
  const canManageAppointments = await hasAtelierPermission(supabase, atelier.id, "appointments.manage");
  const [{ data: requests,error },{ data: notifications }] = await Promise.all([
    supabase.from("appointment_requests").select("id,requested_at,note,status,staff_note,created_at,clients(full_name,email,phone)").eq("atelier_id",atelier.id).order("requested_at",{ascending:true}),
    supabase.from("atelier_notifications").select("id,title,body,created_at,read_at").eq("atelier_id",atelier.id).order("created_at",{ascending:false}).limit(12)
  ]);
  const unread = (notifications ?? []).filter(n=>!n.read_at).length;
  return <main className="content">
    <div className="headrow"><div><p className="eyebrow">RELATION CLIENT</p><h1 className="heading">Rendez-vous</h1><p className="sub">Demandes envoyées par les clients de {atelier.name}.</p></div><Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link></div>
    <section className="panel"><div className="panelhead"><h2>Demandes reçues</h2><span className="pill">{requests?.filter(r=>r.status==="pending").length ?? 0} en attente</span></div>
      {error ? <p className="formError">Impossible de charger les demandes.</p> : requests?.length ? <div className="tablewrap"><table><thead><tr><th>Client</th><th>Date souhaitée</th><th>Précisions</th><th>Statut / action</th></tr></thead><tbody>
      {requests.map((r:any)=><tr key={r.id}><td><strong>{r.clients?.full_name ?? "Client"}</strong><br/><span className="muted">{r.clients?.email ?? r.clients?.phone ?? ""}</span></td><td>{formatDate(r.requested_at)}</td><td>{r.note || "—"}{r.staff_note && <p className="muted">Note atelier : {r.staff_note}</p>}</td><td><span className="status">{statusLabels[r.status] ?? r.status}</span>{canManageAppointments && r.status==="pending" && <form action={updateAppointment} className="stackForm"><input type="hidden" name="request_id" value={r.id}/><input name="staff_note" maxLength={500} placeholder="Réponse facultative"/><div className="inlineStatus"><button className="smallSave" name="status" value="approved">Accepter</button><button className="smallSave" name="status" value="rejected">Refuser</button></div></form>}</td></tr>)}
      </tbody></table></div> : <p className="emptyhint">Aucune demande de rendez-vous pour le moment.</p>}
    </section>
    <section className="panel" style={{marginTop:18}}><div className="panelhead"><h2>Notifications</h2><span className="pill">{unread} non lue(s)</span>{canManageAppointments && unread>0 && <form action={markNotificationsRead}><button className="smallSave" type="submit">Tout marquer comme lu</button></form>}</div>
      {notifications?.length ? <ul className="portalNotifications">{notifications.map(n=><li key={n.id}><strong>{n.title}</strong><p>{n.body}</p><span className="muted">{formatDate(n.created_at)}</span></li>)}</ul> : <p className="emptyhint">Aucune notification.</p>}
    </section>
  </main>;
}
