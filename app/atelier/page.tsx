import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission } from "@/lib/atelier-permissions";
import SignOutButton from "./sign-out";
export const metadata = { title: "Mon atelier | CoutureFlow" };

export default async function AtelierPage() {
  const { supabase, user, atelier } = await getActiveAtelier();
  const [canReadOrders, canReadFinance, canManageTeam] = await Promise.all([
    hasAtelierPermission(supabase, atelier.id, "orders.read"),
    hasAtelierPermission(supabase, atelier.id, "finance.write"),
    hasAtelierPermission(supabase, atelier.id, "team.manage"),
  ]);

  return <main className="authPage">
    <section className="authCard">
      <a className="authBrand" href="/"><span className="brandmark">CF</span>CoutureFlow</a>
      <p className="eyebrow">ESPACE SÉCURISÉ</p>
      <h1 className="authTitle">Bienvenue chez {atelier.name}</h1>
      <p className="sub">Connecté avec {user.email ?? "votre compte"}.</p>
      <p className="authMessage">Votre espace de travail est prêt. Gérez maintenant vos clients, commandes et mensurations.</p>
      <div className="quickLinks">
        <a className="quickLink" href="/atelier/clients">Clients<span>Répertoire et coordonnées</span></a>
        {canReadOrders && <a className="quickLink" href="/atelier/commandes">Commandes<span>Suivi de confection</span></a>}
        <a className="quickLink" href="/atelier/rendez-vous">Rendez-vous<span>Demandes clients et notifications</span></a>\n        <a className="quickLink" href="/atelier/mesures">Mesures<span>Fiches de mensurations</span></a>
        <a className="quickLink" href="/atelier/modeles">Modèles<span>Catalogue de créations</span></a>
        {canReadFinance && <a className="quickLink" href="/atelier/finances">Finances<span>Paiements et dépenses</span></a>}
        {canManageTeam && <a className="quickLink" href="/atelier/equipe">Équipe<span>Gérer les membres et les rôles</span></a>}
        <a className="quickLink" href="/atelier/selection">Changer d'atelier<span>Sélectionner un autre espace</span></a>
      </div>
      <SignOutButton />
    </section>
  </main>;
}
