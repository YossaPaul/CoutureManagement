import Link from "next/link";
import { Scissors, ClipboardList, Users, Wallet, Ruler, ArrowRight, ShieldCheck } from "lucide-react";

const features = [
  { icon: ClipboardList, title: "Commandes maîtrisées", text: "Suivez chaque confection, de la prise de commande à la livraison." },
  { icon: Users, title: "Fichier clients", text: "Centralisez les coordonnées et l'historique de vos clients." },
  { icon: Ruler, title: "Mensurations", text: "Retrouvez les mesures de chaque client au même endroit." },
  { icon: Wallet, title: "Finances claires", text: "Enregistrez acomptes, paiements et dépenses en XAF." },
];

export default function Home() {
  return <main style={{ minHeight: "100vh", background: "#f7f8f6", color: "#17231e" }}>
    <header style={{ maxWidth: 1120, margin: "auto", padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 22, color: "inherit", textDecoration: "none" }}>
        <span style={{ background: "#173f32", color: "white", width: 38, height: 38, borderRadius: 12, display: "grid", placeItems: "center" }}><Scissors size={19}/></span>CoutureFlow
      </Link>
      <Link href="/connexion" className="secondaryLink">Connexion</Link>
    </header>
    <section style={{ maxWidth: 1120, margin: "auto", padding: "76px 28px 84px", display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(260px,.8fr)", gap: 48, alignItems: "center" }}>
      <div>
        <p className="eyebrow">LE GESTIONNAIRE DE VOTRE ATELIER</p>
        <h1 style={{ fontSize: "clamp(42px,6vw,68px)", lineHeight: 1.04, letterSpacing: "-.045em", margin: "18px 0", maxWidth: 720 }}>Votre savoir-faire mérite une gestion simple.</h1>
        <p style={{ fontSize: 18, lineHeight: 1.7, color: "#64736b", maxWidth: 600 }}>Organisez vos clients, commandes, mensurations et finances dans un espace sécurisé conçu pour les ateliers de couture.</p>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }}>
          <Link href="/connexion" className="primary" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>Créer mon espace <ArrowRight size={17}/></Link>
          <Link href="/connexion" className="secondaryLink">J'ai déjà un compte</Link>
        </div>
        <p style={{ marginTop: 22, color: "#738078", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}><ShieldCheck size={16}/> Vos données d'atelier sont protégées par des contrôles d'accès.</p>
      </div>
      <div style={{ background: "#173f32", color: "white", borderRadius: 26, padding: 30, boxShadow: "0 24px 60px #173f3220" }}>
        <div style={{ fontSize: 12, letterSpacing: ".12em", opacity: .7 }}>COUTUREFLOW</div>
        <div style={{ fontSize: 30, fontWeight: 750, lineHeight: 1.15, marginTop: 18 }}>Un atelier organisé. Des clients satisfaits.</div>
        <div style={{ display: "grid", gap: 12, marginTop: 28 }}>
          {["Clients et fiches de mesures","Commandes et suivi de confection","Acomptes et dépenses en XAF"].map((item) => <div key={item} style={{ border: "1px solid #ffffff30", borderRadius: 12, padding: 14, display: "flex", gap: 10, alignItems: "center" }}><span style={{ color: "#a8d8bd" }}>✓</span>{item}</div>)}
        </div>
      </div>
    </section>
    <section style={{ background: "white", padding: "64px 28px" }}>
      <div style={{ maxWidth: 1120, margin: "auto" }}>
        <p className="eyebrow">TOUT AU MÊME ENDROIT</p>
        <h2 style={{ fontSize: 34, margin: "12px 0 30px" }}>Les outils essentiels de votre quotidien</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 18 }}>
          {features.map(({icon:Icon,title,text}) => <article key={title} style={{ padding: 22, border: "1px solid #e7ece8", borderRadius: 16 }}><Icon size={22}/><h3 style={{ margin: "16px 0 8px" }}>{title}</h3><p style={{ color: "#68766e", lineHeight: 1.6, margin: 0 }}>{text}</p></article>)}
        </div>
      </div>
    </section>
    <footer style={{ maxWidth: 1120, margin: "auto", padding: 28, color: "#77837c", fontSize: 13 }}>© {new Date().getFullYear()} CoutureFlow · Gestion d'atelier en XAF</footer>
  </main>;
}
