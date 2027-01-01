import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClientForm from "./client-form";

export const metadata = { title: "Clients | CoutureFlow" };

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: atelier } = await supabase
    .from("ateliers")
    .select("id, name")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!atelier) redirect("/atelier/configuration");

  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, full_name, phone, email, created_at")
    .eq("atelier_id", atelier.id)
    .order("created_at", { ascending: false });

  return (
    <main className="content">
      <div className="headrow">
        <div>
          <p className="eyebrow">GESTION DE L'ATELIER</p>
          <h1 className="heading">Clients</h1>
          <p className="sub">Les coordonnées des clients de {atelier.name}.</p>
        </div>
        <Link className="secondaryLink" href="/atelier">Retour à l'atelier</Link>
      </div>

      <section className="clientLayout">
        <div className="panel">
          <div className="panelhead">
            <h2>Répertoire clients</h2>
            <span className="pill">{clients?.length ?? 0} client(s)</span>
          </div>
          {error ? (
            <p className="formError">Impossible de charger les clients pour le moment.</p>
          ) : clients && clients.length > 0 ? (
            <div className="tablewrap">
              <table>
                <thead><tr><th>Nom</th><th>Téléphone</th><th>E-mail</th></tr></thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td className="client">{client.full_name}</td>
                      <td>{client.phone || "—"}</td>
                      <td>{client.email || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="emptyhint">Aucun client pour le moment. Ajoutez votre premier client avec le formulaire.</p>
          )}
        </div>

        <section className="panel">
          <div className="panelhead"><h2>Nouveau client</h2></div>
          <ClientForm />
        </section>
      </section>
    </main>
  );
}
