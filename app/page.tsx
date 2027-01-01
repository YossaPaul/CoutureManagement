import Link from "next/link";
import {
  Scissors, ClipboardList, Users, Wallet, Ruler, ArrowRight,
  ShieldCheck, Sparkles, CalendarDays, CircleCheck, TrendingUp,
  Check
} from "lucide-react";

const features = [
  { icon: ClipboardList, title: "Commandes maîtrisées", text: "Suivez chaque confection, de la prise de commande jusqu'à la livraison." },
  { icon: Users, title: "Clients centralisés", text: "Gardez les coordonnées et l'historique de chaque client à portée de main." },
  { icon: Ruler, title: "Mensurations fiables", text: "Retrouvez rapidement les fiches de mesures pour chaque création." },
  { icon: Wallet, title: "Finances lisibles", text: "Suivez les acomptes, paiements et dépenses en francs CFA." },
];

const workflow = [
  "Un espace indépendant pour chaque atelier",
  "Des commandes et des étapes clairement suivies",
  "Les paiements et dépenses réunis au même endroit",
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "CoutureFlow",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "fr",
  url: "https://coutureflow.vercel.app",
  description:
    "Logiciel de gestion pour atelier de couture : suivi des clients, commandes, mensurations, équipe et paiements en francs CFA.",
  featureList: [
    "Gestion des clients et de leur historique",
    "Suivi des commandes de couture",
    "Fiches de mensurations",
    "Suivi des acomptes, paiements et dépenses en XAF",
    "Espace indépendant pour chaque atelier",
  ],
};

export default function Home() {
  return (
    <main className="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="landingHeader">
        <div className="landingHeaderInner">
          <Link href="/" className="landingBrand" aria-label="CoutureFlow, accueil">
            <span className="landingBrandMark"><Scissors size={19} strokeWidth={2.2} /></span>
            <span>Couture<span>Flow</span></span>
          </Link>
          <nav className="landingNav" aria-label="Navigation principale">
            <a href="#fonctionnalites">Fonctionnalités</a>
            <a href="#methode">Notre approche</a>
          </nav>
          <Link href="/connexion" className="landingLogin">Connexion <ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="landingHero">
        <div className="landingHeroInner">
          <div className="landingHeroCopy">
            <div className="landingKicker"><Sparkles size={14} /> L'atelier, parfaitement organisé</div>
            <h1>Votre talent mérite un atelier <em>bien organisé.</em></h1>
            <p className="landingLead">Clients, commandes, mensurations et finances : retrouvez l'essentiel de votre activité de couture dans un espace simple, élégant et sécurisé.</p>
            <div className="landingActions">
              <Link href="/connexion" className="landingPrimary">Créer mon espace <ArrowRight size={17} /></Link>
              <a href="#fonctionnalites" className="landingSecondary">Découvrir la plateforme</a>
            </div>
            <div className="landingTrust"><ShieldCheck size={17} /><span>Un espace de travail indépendant pour chaque atelier.</span></div>
          </div>

          <div className="landingPreviewWrap" aria-label="Aperçu illustratif du tableau de bord CoutureFlow">
            <div className="landingPreviewGlow" />
            <div className="landingPreview">
              <div className="previewTop">
                <div className="previewBrand"><span className="previewBrandIcon"><Scissors size={13}/></span> CoutureFlow</div>
                <div className="previewUser"><span>AM</span></div>
              </div>
              <div className="previewBody">
                <div className="previewWelcome">
                  <div><span className="previewOverline">VOTRE ATELIER</span><strong>Bonjour, Amélie</strong><small>Voici le résumé de votre activité.</small></div>
                  <span className="previewDate"><CalendarDays size={12}/> Aujourd'hui</span>
                </div>
                <div className="previewStats">
                  <div className="previewStat"><span>Commandes actives</span><strong>18</strong><small><TrendingUp size={11}/> En cours</small></div>
                  <div className="previewStat"><span>Clients</span><strong>64</strong><small><Users size={11}/> Répertoire</small></div>
                </div>
                <div className="previewOrders">
                  <div className="previewSectionTitle"><strong>Commandes récentes</strong><span>Voir tout</span></div>
                  <div className="previewOrder"><span className="previewOrderIcon dress">✦</span><span className="previewOrderText"><b>Ensemble cérémonie</b><small>Client : Marie N.</small></span><span className="previewStatus">En cours</span></div>
                  <div className="previewOrder"><span className="previewOrderIcon shirt">✧</span><span className="previewOrderText"><b>Tenue traditionnelle</b><small>Client : Paul T.</small></span><span className="previewStatus ready">À livrer</span></div>
                </div>
                <div className="previewFoot"><span><CircleCheck size={13}/> Atelier à jour</span><span>Mis à jour à l'instant</span></div>
              </div>
            </div>
            <div className="previewFloating"><span><Check size={14}/></span><div><b>Tout est centralisé</b><small>Votre atelier, en un seul endroit</small></div></div>
          </div>
        </div>
        <div className="landingHeroDecor landingDecorOne" />
        <div className="landingHeroDecor landingDecorTwo" />
      </section>

      <section className="landingFeatures" id="fonctionnalites">
        <div className="landingSectionInner">
          <div className="landingSectionIntro">
            <span className="landingEyebrow">PENSÉ POUR LES ATELIERS</span>
            <h2>Moins de paperasse.<br/><em>Plus de temps pour créer.</em></h2>
            <p>Les bons outils pour garder le contrôle de votre activité, sans compliquer votre quotidien.</p>
          </div>
          <div className="landingFeatureGrid">
            {features.map(({ icon: Icon, title, text }, index) => (
              <article className="landingFeature" key={title}>
                <span className="landingFeatureIcon"><Icon size={21} strokeWidth={1.8}/></span>
                <span className="landingFeatureNumber">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landingMethod" id="methode">
        <div className="landingMethodInner">
          <div>
            <span className="landingEyebrow">SIMPLE ET STRUCTURÉ</span>
            <h2>Votre atelier.<br/><em>Vos règles. Votre rythme.</em></h2>
          </div>
          <div className="landingMethodList">
            {workflow.map((item) => <div className="landingMethodItem" key={item}><span><Check size={15}/></span>{item}</div>)}
          </div>
        </div>
      </section>

      <section className="landingFeatures" aria-labelledby="coutureflow-cameroun">
        <div className="landingSectionInner">
          <div className="landingSectionIntro">
            <span className="landingEyebrow">LOGICIEL POUR COUTURIERS ET ATELIERS</span>
            <h2 id="coutureflow-cameroun">Un logiciel de gestion pour atelier de couture au Cameroun</h2>
            <p>
              CoutureFlow aide les couturiers, tailleurs et responsables d'atelier à organiser leur activité
              au même endroit. Retrouvez les informations clients, les commandes en cours, les fiches de
              mensurations et le suivi des paiements en francs CFA (XAF), dans un espace de travail
              indépendant pour chaque atelier.
            </p>
          </div>
          <div className="landingFeatureGrid">
            <article className="landingFeature">
              <h3>Gestion des clients</h3>
              <p>Centralisez les coordonnées et l'historique des personnes qui confient leurs créations à votre atelier.</p>
            </article>
            <article className="landingFeature">
              <h3>Suivi des commandes de couture</h3>
              <p>Gardez une vue claire sur les confections, leur avancement et les livraisons à préparer.</p>
            </article>
            <article className="landingFeature">
              <h3>Fiches de mensurations</h3>
              <p>Retrouvez les mesures utiles à chaque client pour mieux préparer les prochaines réalisations.</p>
            </article>
            <article className="landingFeature">
              <h3>Suivi financier en XAF</h3>
              <p>Consultez les acomptes, les paiements et les dépenses de votre atelier en francs CFA.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="landingCta">
        <div className="landingCtaInner">
          <div><span className="landingEyebrow">PRÊT À MIEUX VOUS ORGANISER ?</span><h2>Faites grandir votre atelier avec sérénité.</h2></div>
          <Link href="/connexion" className="landingPrimary landingCtaButton">Commencer maintenant <ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="landingFooter">
        <div className="landingFooterInner">
          <Link href="/" className="landingBrand"><span className="landingBrandMark"><Scissors size={17}/></span><span>Couture<span>Flow</span></span></Link>
          <span>© {new Date().getFullYear()} CoutureFlow · Gestion d'atelier en XAF</span>
          <Link href="/connexion">Accéder à mon espace <ArrowRight size={14}/></Link>
        </div>
      </footer>
    </main>
  );
}
