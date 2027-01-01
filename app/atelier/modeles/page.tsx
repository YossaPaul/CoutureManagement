import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import ModelForm from "./model-form";
export const metadata={title:"Modèles | CoutureFlow"};
export default async function ModelsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:atelier}=await supabase.from("ateliers").select("id,name").order("created_at").limit(1).maybeSingle();if(!atelier)redirect("/atelier/configuration");
 const {data:models,error}=await supabase.from("models").select("id,name,description,base_price,created_at").eq("atelier_id",atelier.id).order("created_at",{ascending:false});
 return <main className="content"><div className="headrow"><div><p className="eyebrow">CATALOGUE</p><h1 className="heading">Modèles & créations</h1><p className="sub">Catalogue de {atelier.name}.</p></div><Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link></div>
 <div className="clientLayout"><section className="panel"><div className="panelhead"><h2>Modèles enregistrés</h2><span className="pill">{models?.length??0} modèle(s)</span></div>
 {error?<p className="formError">Chargement impossible.</p>:models?.length?<div className="tablewrap"><table><thead><tr><th>Modèle</th><th>Description</th><th>Prix de base</th></tr></thead><tbody>{models.map(m=><tr key={m.id}><td className="client">{m.name}</td><td>{m.description||"—"}</td><td>{Number(m.base_price).toLocaleString("fr-FR")} XAF</td></tr>)}</tbody></table></div>:<p className="emptyhint">Aucun modèle enregistré.</p>}</section>
 <section className="panel"><div className="panelhead"><h2>Nouveau modèle</h2></div><ModelForm/></section></div></main>;
}
