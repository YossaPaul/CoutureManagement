import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out";
export const metadata = { title: "Mon atelier | CoutureFlow" };

export default async function AtelierPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: atelier } = await supabase
    .from("ateliers")
    .select("name")
    .limit(1)
    .maybeSingle();

  if (!atelier) redirect("/atelier/configuration");

  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">ESPACE SÉCURISÉ</p>
      <h1 className="authTitle">Bienvenue chez {atelier.name}</h1>
      <p className="sub">Connecté avec {user.email ?? "votre compte"}.</p>
      <p className="authMessage">Votre atelier est créé. Vous pouvez maintenant commencer à enregistrer vos clients.</p>
      <p><a className="primary" href="/atelier/clients">Ouvrir la gestion des clients</a></p>
      <SignOutButton />
    </section>
  </main>;
}
