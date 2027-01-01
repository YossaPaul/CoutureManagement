import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {ExpenseForm,PaymentForm} from "./forms";
export const metadata={title:"Finances | CoutureFlow"};
export default async function FinancePage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/connexion");
 const {data:atelier}=await supabase.from("ateliers").select("id,name").order("created_at").limit(1).maybeSingle();if(!atelier)redirect("/atelier/configuration");
 const [{data:orders},{data:payments},{data:expenses}]=await Promise.all([
 supabase.from("orders").select("id,reference,total_amount,deposit_amount").eq("atelier_id",atelier.id).neq("status","cancelled").order("created_at",{ascending:false}),
 supabase.from("payments").select("id,amount,method,paid_at,orders(reference)").eq("atelier_id",atelier.id).order("created_at",{ascending:false}),
 supabase.from("expenses").select("id,label,category,amount,spent_at").eq("atelier_id",atelier.id).order("spent_at",{ascending:false})
 ]);
 const income=(payments??[]).reduce((s,p)=>s+Number(p.amount),0),cost=(expenses??[]).reduce((s,e)=>s+Number(e.amount),0);
 const money=(n:number)=>n.toLocaleString("fr-FR")+" XAF";
 return <main className="content"><div className="headrow"><div><p className="eyebrow">PILOTAGE</p><h1 className="heading">Finances</h1><p className="sub">Suivi des encaissements et dépenses de {atelier.name}.</p></div><Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link></div>
 <div className="stats"><div className="stat"><span className="statlabel">Encaissements</span><div className="statvalue">{money(income)}</div></div><div className="stat"><span className="statlabel">Dépenses</span><div className="statvalue">{money(cost)}</div></div><div className="stat"><span className="statlabel">Solde net</span><div className="statvalue">{money(income-cost)}</div></div><div className="stat"><span className="statlabel">Commandes ouvertes</span><div className="statvalue">{orders?.length??0}</div></div></div>
 <div className="clientLayout"><section className="panel"><div className="panelhead"><h2>Enregistrer un paiement</h2></div><PaymentForm orders={(orders??[]) as any}/><div className="dividerSpace"/><div className="panelhead"><h2>Ajouter une dépense</h2></div><ExpenseForm atelierId={atelier.id}/></section>
 <section className="panel"><div className="panelhead"><h2>Historique des paiements</h2></div>{payments?.length?<div className="tablewrap"><table><thead><tr><th>Commande</th><th>Date</th><th>Montant</th></tr></thead><tbody>{payments.map((p:any)=><tr key={p.id}><td>{p.orders?.reference??"—"}</td><td>{p.paid_at?new Date(p.paid_at).toLocaleDateString("fr-FR"):"—"}</td><td>{money(Number(p.amount))}</td></tr>)}</tbody></table></div>:<p className="emptyhint">Aucun paiement.</p>}
 <div className="panelhead" style={{marginTop:24}}><h2>Dépenses récentes</h2></div>{expenses?.length?<div className="tablewrap"><table><thead><tr><th>Libellé</th><th>Date</th><th>Montant</th></tr></thead><tbody>{expenses.map(e=><tr key={e.id}><td>{e.label}</td><td>{e.spent_at}</td><td>{money(Number(e.amount))}</td></tr>)}</tbody></table></div>:<p className="emptyhint">Aucune dépense.</p>}</section></div></main>;
}
