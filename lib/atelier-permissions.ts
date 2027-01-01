import type { SupabaseClient } from "@supabase/supabase-js";

export type AtelierRole = "owner" | "manager" | "tailor" | "assistant";
export type AtelierPermission =
  | "clients.write"
  | "orders.read"
  | "orders.write"
  | "orders.update"
  | "measurements.write"
  | "models.write"
  | "finance.write"
  | "appointments.manage"
  | "team.manage";

const permissions: Record<AtelierRole, readonly AtelierPermission[]> = {
  owner: ["clients.write", "orders.read", "orders.write", "orders.update", "measurements.write", "models.write", "finance.write", "appointments.manage", "team.manage"],
  manager: ["clients.write", "orders.read", "orders.write", "orders.update", "measurements.write", "models.write", "finance.write", "appointments.manage"],
  tailor: ["clients.write", "orders.read", "orders.write", "orders.update", "measurements.write", "models.write"],
  assistant: ["appointments.manage"],
};

export async function hasAtelierPermission(
  supabase: SupabaseClient,
  atelierId: string,
  permission: AtelierPermission
): Promise<boolean> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return false;

  const { data: membership, error } = await supabase
    .from("atelier_members")
    .select("role")
    .eq("atelier_id", atelierId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !membership) return false;
  const role = membership.role as AtelierRole;
  return Object.prototype.hasOwnProperty.call(permissions, role)
    && permissions[role].includes(permission);
}

export const ROLE_LABELS: Record<AtelierRole, string> = {
  owner: "Propriétaire",
  manager: "Responsable",
  tailor: "Couturier",
  assistant: "Assistant",
};

export const ROLE_DESCRIPTIONS: Record<AtelierRole, string> = {
  owner: "Accès complet, gestion de l'équipe et des paramètres.",
  manager: "Gestion opérationnelle, commandes, finances et rendez-vous.",
  tailor: "Gestion des clients, mesures, modèles et commandes.",
  assistant: "Consultation des données autorisées et traitement des demandes de rendez-vous, sans accès aux commandes ni aux finances.",
};
