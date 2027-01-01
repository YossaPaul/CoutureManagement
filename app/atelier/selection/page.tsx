import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ACTIVE_ATELIER_COOKIE } from "@/lib/atelier";
import { selectActiveAtelier } from "./actions";

export const metadata = { title: "Choisir un atelier | CoutureFlow" };

export default async function AtelierSelectionPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/connexion");

  const { data: ateliers, error } = await supabase
    .from("ateliers")
    .select("id, name, address")
    .order("created_at", { ascending: true });

  if (error) throw new Error("Impossible de charger vos ateliers.");
  if (!ateliers?.length) redirect("/atelier/configuration");

  const cookieStore = await cookies();
  const selectedId = cookieStore.get(ACTIVE_ATELIER_COOKIE)?.value;
  if (ateliers.length === 1) redirect("/atelier");
  if (ateliers.some((atelier) => atelier.id === selectedId)) redirect("/atelier");

  return (
    <main className="authPage">
      <section className="authCard">
        <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
        <p className="eyebrow">ESPACE DE TRAVAIL</p>
        <h1 className="authTitle">Choisir un atelier</h1>
        <p className="sub">Sélectionnez l'atelier que vous souhaitez gérer pour cette session.</p>
        <div className="quickLinks">
          {ateliers.map((atelier) => (
            <form action={selectActiveAtelier} key={atelier.id}>
              <input type="hidden" name="atelier_id" value={atelier.id} />
              <button className="quickLink" type="submit">
                {atelier.name}
                <span>{atelier.address || "Ouvrir cet atelier"}</span>
              </button>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
