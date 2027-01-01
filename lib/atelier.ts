import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ACTIVE_ATELIER_COOKIE = "coutureflow_active_atelier";

export async function getActiveAtelier() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/connexion");

  const { data: ateliers, error } = await supabase
    .from("ateliers")
    .select("id, name")
    .order("created_at", { ascending: true });

  if (error) throw new Error("Impossible de charger vos ateliers.");
  if (!ateliers?.length) redirect("/atelier/configuration");

  const cookieStore = await cookies();
  const selectedId = cookieStore.get(ACTIVE_ATELIER_COOKIE)?.value;
  const selected = ateliers.find((atelier) => atelier.id === selectedId);

  if (selected) return { supabase, user, atelier: selected };
  if (ateliers.length === 1) return { supabase, user, atelier: ateliers[0] };

  redirect("/atelier/selection");
}
