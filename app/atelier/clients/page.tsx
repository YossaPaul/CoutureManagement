import Link from "next/link";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";
import ClientForm from "./client-form";

export const metadata = { title: "Clients | CoutureFlow" };

export default async function ClientsPage() {
  const { supabase, atelier } = await getActiveAtelier();
  const canWrite = await hasAtelierPermission(supabase, atelier.id, "clients.write");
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
            <p className="emptyhint">Aucun client pour le moment. {canWrite ? "Ajoutez votre premier client avec le formulaire." : "Les clients ajoutés par l’atelier apparaîtront ici."}</p>
          )}
        </div>
        {canWrite && <section className="panel">
          <div className="panelhead"><h2>Nouveau client</h2></div>
          <ClientForm />
        </section>}
      </section>
    </main>
  );
}
