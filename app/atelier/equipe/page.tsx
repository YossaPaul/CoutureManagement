import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission, ROLE_DESCRIPTIONS, ROLE_LABELS, type AtelierRole } from "@/lib/atelier-permissions";
import { removeAtelierMember, updateAtelierMemberRole } from "./actions";
import { inviteAtelierMember } from "./invitation-actions";

export const metadata = { title: "Équipe | CoutureFlow" };

const roleOptions: AtelierRole[] = ["manager", "tailor", "assistant"];

const inviteMessages: Record<string, string> = {
  sent: "Invitation envoyée. Le membre apparaîtra dans l'équipe après avoir confirmé son adresse.",
  invalid_email: "Saisissez une adresse e-mail valide.",
  invalid_role: "Le rôle sélectionné n'est pas autorisé.",
  forbidden: "Vous n'avez pas le droit d'inviter des membres.",
  admin_config: "La configuration serveur des invitations est incomplète. Contactez l'administrateur.",
  already_pending: "Une invitation est déjà en attente pour cette adresse.",
  already_member: "Cette adresse appartient déjà à un membre de cet atelier.",
  account_exists: "Cette adresse possède déjà un compte CoutureFlow. La procédure d'ajout d'un compte existant sera disponible prochainement.",
  database: "Impossible de vérifier les invitations. Réessayez plus tard.",
  email_failed: "Supabase n'a pas pu envoyer l'invitation. Vérifiez la configuration e-mail.",
  invite_record_failed: "L'e-mail a peut-être été envoyé, mais l'invitation n'a pas pu être enregistrée. Contactez l'administrateur avant de renvoyer.",
};

export default async function AtelierTeamPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const params = await searchParams;
  const inviteMessage = params.invite ? inviteMessages[params.invite] : undefined;
  const { supabase, atelier, user } = await getActiveAtelier();
  const canManage = await hasAtelierPermission(supabase, atelier.id, "team.manage");
  const { data: members, error } = await supabase
    .from("atelier_members")
    .select("user_id, role, created_at")
    .eq("atelier_id", atelier.id)
    .order("created_at", { ascending: true });

  if (error) throw new Error("Impossible de charger les membres de l'équipe.");

  return (
    <main className="content">
      <div className="headrow">
        <div>
          <p className="eyebrow">ORGANISATION DE L'ATELIER</p>
          <h1 className="heading">Équipe</h1>
          <p className="sub">Consultez les membres et gérez leurs niveaux d'accès.</p>
        </div>
        <a className="secondaryLink" href="/atelier">Retour à l'atelier</a>
      </div>

      {inviteMessage && <p className={params.invite === "sent" ? "authMessage" : "formError"} role="status">{inviteMessage}</p>}

      {canManage && <section className="panel" style={{ marginBottom: 22 }}>
        <div className="panelhead"><h2>Inviter un employé</h2></div>
        <p className="sub">Un e-mail sécurisé sera envoyé. Le membre rejoindra l'atelier après confirmation de son adresse.</p>
        <form action={inviteAtelierMember} className="authForm" style={{ maxWidth: 560 }}>
          <label>Adresse e-mail
            <input type="email" name="email" required maxLength={254} placeholder="employe@exemple.com" />
          </label>
          <label>Rôle
            <select name="role" defaultValue="tailor" required>
              <option value="manager">Responsable</option>
              <option value="tailor">Couturier</option>
              <option value="assistant">Assistant</option>
            </select>
          </label>
          <button className="primary authSubmit" type="submit">Envoyer l'invitation</button>
        </form>
      </section>}

      <section className="panel" style={{ marginBottom: 22 }}>
        <div className="panelhead">
          <h2>Rôles et accès</h2>
          <span className="pill">{members?.length ?? 0} membre(s)</span>
        </div>
        <div className="quickLinks">
          {roleOptions.map((role) => (
            <article className="quickLink" key={role}>
              {ROLE_LABELS[role]}
              <span>{ROLE_DESCRIPTIONS[role]}</span>
            </article>
          ))}
        </div>
        <p className="sub">Le propriétaire conserve toujours le contrôle complet et ne peut pas être rétrogradé depuis cette page.</p>
      </section>

      <section className="panel">
        <div className="panelhead"><h2>Membres de {atelier.name}</h2></div>
        {!canManage && <p className="formError">Seul le propriétaire peut modifier les rôles ou retirer des membres.</p>}
        <div className="tablewrap">
          <table>
            <thead><tr><th>Membre</th><th>Rôle</th><th>Ajouté le</th>{canManage && <th>Actions</th>}</tr></thead>
            <tbody>
              {(members ?? []).map((member) => {
                const isSelf = member.user_id === user.id;
                const role = member.role as AtelierRole;
                const isOwner = role === "owner";
                return (
                  <tr key={member.user_id}>
                    <td>{isSelf ? "Vous" : "Membre"} <span className="sub">{member.user_id.slice(0, 8)}…</span></td>
                    <td>{ROLE_LABELS[role] ?? role}</td>
                    <td>{new Date(member.created_at).toLocaleDateString("fr-FR")}</td>
                    {canManage && <td>
                      {!isOwner && !isSelf ? (
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <form action={updateAtelierMemberRole} style={{ display: "flex", gap: 6 }}>
                            <input type="hidden" name="member_id" value={member.user_id} />
                            <select name="role" defaultValue={role} aria-label="Rôle du membre">
                              {roleOptions.map((option) => <option value={option} key={option}>{ROLE_LABELS[option]}</option>)}
                            </select>
                            <button className="smallSave" type="submit">Enregistrer</button>
                          </form>
                          <form action={removeAtelierMember}>
                            <input type="hidden" name="member_id" value={member.user_id} />
                            <button className="smallSave" type="submit">Retirer</button>
                          </form>
                        </div>
                      ) : <span className="sub">{isOwner ? "Accès propriétaire" : "Votre compte"}</span>}
                    </td>}
                  </tr>
                );
              })}
              {!members?.length && <tr><td colSpan={canManage ? 4 : 3}>Aucun membre pour le moment.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
