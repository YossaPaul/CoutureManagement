import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out";
export const metadata = { title: "Mon atelier | CoutureFlow" };
export default async function AtelierPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">ESPACE SÉCURISÉ</p>
      <h1 className="authTitle">Votre espace atelier</h1>
      <p className="sub">Vous êtes connecté avec {user?.email ?? "votre compte"}.</p>
      <p className="authMessage">Votre compte est prêt. La prochaine étape sera de créer et configurer votre atelier.</p>
      <SignOutButton />
    </section>
  </main>;
}
