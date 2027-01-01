import { Scissors, LayoutDashboard, ClipboardList, Users, Ruler, Shirt, CalendarDays, Wallet, Settings, Plus, Search, Bell, ArrowUpRight } from "lucide-react";
const nav = [
  [LayoutDashboard,"Vue d'ensemble",true],[ClipboardList,"Commandes",false],[Users,"Clients",false],
  [Ruler,"Mesures",false],[Shirt,"Modèles & tissus",false],[CalendarDays,"Calendrier",false],[Wallet,"Finances",false]
] as const;
const orders = [
  {ref:"CF-2027-001",client:"Amina N.",model:"Robe kaba moderne",due:"08 janv. 2027",amount:"45 000 XAF",status:"En confection"},
  {ref:"CF-2027-002",client:"Patrick M.",model:"Ensemble deux pièces",due:"10 janv. 2027",amount:"32 500 XAF",status:"En attente"},
  {ref:"CF-2027-003",client:"Sarah T.",model:"Tenue cérémonie",due:"12 janv. 2027",amount:"68 000 XAF",status:"Terminé"}
];
export default function Home(){
 return <div className="shell">
  <aside className="sidebar">
   <div className="brand"><span className="brandmark"><Scissors size={19}/></span>CoutureFlow</div>
   <div className="workspace">ESPACE ATELIER<strong>Atelier Démo</strong></div>
   <div><div className="navlabel">MENU PRINCIPAL</div><nav className="nav">{nav.map(([Icon,label,active])=><a key={label} className={active?"active":""} href="#"><Icon size={17}/>{label}</a>)}</nav></div>
   <div className="sidebarbottom"><Settings size={15}/> &nbsp; Paramètres<br/><br/>CoutureFlow · Version initiale</div>
  </aside>
  <main className="main">
   <header className="topbar"><div className="crumb">Atelier / <strong>Vue d'ensemble</strong></div><div style={{display:"flex",alignItems:"center",gap:18}}><Bell size={18} color="#74817b"/><div className="avatar">AD</div></div></header>
   <section className="content">
    <div className="headrow"><div><div className="eyebrow">JEUDI 1 JANVIER 2027</div><h1 className="heading">Bonjour, bienvenue 👋</h1><div className="sub">Voici ce qui se passe dans votre atelier aujourd'hui.</div></div><button className="primary"><Plus size={15} style={{verticalAlign:"middle",marginRight:6}}/>Nouvelle commande</button></div>
    <div className="stats">
     <div className="stat"><div className="statlabel">Commandes en cours</div><div className="statvalue">18</div><div className="statfoot">↗ 12% ce mois</div></div>
     <div className="stat"><div className="statlabel">Clients enregistrés</div><div className="statvalue">64</div><div className="statfoot">↗ 8 nouveaux clients</div></div>
     <div className="stat"><div className="statlabel">Chiffre d'affaires</div><div className="statvalue">485 000</div><div className="statfoot">XAF · données de démonstration</div></div>
     <div className="stat"><div className="statlabel">À livrer cette semaine</div><div className="statvalue">7</div><div className="statfoot">3 à finaliser rapidement</div></div>
    </div>
    <div className="panel"><div className="panelhead"><h2>Commandes récentes</h2><a className="sub" href="#">Voir toutes <ArrowUpRight size={14} style={{verticalAlign:"middle"}}/></a></div>
     <div className="tablewrap"><table><thead><tr><th>Référence</th><th>Client</th><th>Modèle</th><th>Livraison</th><th>Montant</th><th>Statut</th></tr></thead><tbody>{orders.map(o=><tr key={o.ref}><td className="muted">{o.ref}</td><td className="client">{o.client}</td><td>{o.model}</td><td>{o.due}</td><td>{o.amount}</td><td><span className={o.status==="Terminé"?"status done":"status"}>{o.status}</span></td></tr>)}</tbody></table></div>
     <div className="emptyhint">Aperçu de démonstration — les données réelles seront chargées après connexion à votre atelier.</div>
    </div>
   </section>
  </main>
 </div>
}
