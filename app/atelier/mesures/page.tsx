import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MeasurementForm from "./measurement-form";

export const metadata = { title: "Mesures | CoutureFlow" };

export default async function MeasurementsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: atelier } = await supabase.from("ateliers").select("id,name").order("created_at").limit(1).maybeSingle();
  if (!atelier) redirect("/atelier/configuration");
  const [{ data: clients }, { data: profiles, error }] = await Promise.all([
    supabase.from("clients").select("id,full_name").eq("atelier_id",atelier.id).order("full_name"),
    supabase.from("measurement_profiles").select("id,label,measurements,notes,created_at,clients!inner(id,full_name,atelier_id)")
      .eq("clients.atelier_id",atelier.id).order("created_at",{ascending:false})
  ]);
  return <main className="content">
    <div className="headrow"><div><p className="eyebrow">DOSSIERS CLIENTS</p><h1 className="heading">Mesures</h1><p className="sub">Fiches de mensurations de {atelier.name} (en centimètres).</p></div>
      <Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link></div>
    <div className="clientLayout">
      <section className="panel"><div className="panelhead"><h2>Fiches enregistrées</h2><span className="pill">{profiles?.length??0} fiche(s)</span></div>
        {error?<p className="formError">Impossible de charger les fiches.</p>:profiles?.length?<div className="tablewrap"><table>
          <thead><tr><th>Client</th><th>Fiche</th><th>Mesures</th><th>Date</th></tr></thead>
          <tbody>{profiles.map((p:any)=><tr key={p.id}><td className="client">{p.clients?.full_name}</td><td>{p.label}</td>
            <td>{Object.entries(p.measurements??{}).map(([k,v])=><div key={k}>{k.replaceAll("_"," ")} : {String(v)} cm</div>)}</td>
            <td>{new Date(p.created_at).toLocaleDateString("fr-FR")}</td></tr>)}</tbody>
        </table></div>:<p className="emptyhint">Aucune fiche de mesures pour le moment.</p>}
      </section>
      <section className="panel"><div className="panelhead"><h2>Nouvelle fiche</h2></div><MeasurementForm clients={clients??[]}/></section>
    </div>
  </main>;
}
