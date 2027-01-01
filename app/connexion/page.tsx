import AuthForm from "./form";
export const metadata = { title: "Connexion | CoutureFlow" };
export default function ConnexionPage() {
  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">VOTRE ATELIER, MIEUX ORGANISÉ</p>
      <h1 className="authTitle">Bienvenue sur CoutureFlow</h1>
      <p className="sub">Connectez-vous ou créez votre espace atelier.</p>
      <AuthForm />
      <p className="authFoot">En continuant, vous acceptez nos conditions d’utilisation.</p>
    </section>
  </main>;
}
