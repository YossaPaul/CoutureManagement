"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ACTIVE_ATELIER_COOKIE } from "@/lib/atelier";

export async function selectActiveAtelier(formData: FormData): Promise<void> {
  const atelierId = String(formData.get("atelier_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(atelierId)) return;

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/connexion");

  // RLS ne retourne que les ateliers dont l'utilisateur est membre.
  const { data: atelier } = await supabase
    .from("ateliers")
    .select("id")
    .eq("id", atelierId)
    .maybeSingle();

  if (!atelier) redirect("/atelier/selection");

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ATELIER_COOKIE, atelier.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/atelier",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/atelier");
}
