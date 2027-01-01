import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AtelierSetupForm from "./form";

export const metadata = { title: "Configurer mon atelier | CoutureFlow" };

export default async function AtelierConfigurationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: atelier } = await supabase
    .from("ateliers")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (atelier) redirect("/atelier");

  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">PREMIÈRE CONFIGURATION</p>
      <h1 className="authTitle">Créons votre atelier</h1>
      <p className="sub">Quelques informations suffisent pour commencer à organiser votre activité.</p>
      <AtelierSetupForm email={user.email ?? ""} />
      <p className="authFoot">Vous pourrez compléter ces informations depuis les paramètres de votre atelier.</p>
    </section>
  </main>;
}
