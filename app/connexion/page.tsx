import AuthForm from "./form";
export const metadata = { title: "Connexion | CoutureFlow" };
export default function ConnexionPage() {
  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">VOTRE ATELIER, MIEUX ORGANISÉ</p>
      <h1 className="authTitle">Bienvenue sur CoutureFlow</h1>
      <p className="sub">Connectez-vous à votre espace atelier ou retrouvez vos commandes depuis votre espace client. Si votre atelier a enregistré cette adresse e-mail, vos dossiers seront associés après vérification.</p>
      <AuthForm />
      <p className="authFoot">En continuant, vous acceptez nos conditions d’utilisation.</p>
    </section>
  </main>;
}
