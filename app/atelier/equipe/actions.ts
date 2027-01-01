"use server";

import { revalidatePath } from "next/cache";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission, type AtelierRole } from "@/lib/atelier-permissions";

const assignableRoles: AtelierRole[] = ["manager", "tailor", "assistant"];

export async function updateAtelierMemberRole(formData: FormData): Promise<void> {
  const memberId = String(formData.get("member_id") ?? "");
  const nextRole = String(formData.get("role") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(memberId) || !assignableRoles.includes(nextRole as AtelierRole)) return;

  const { supabase, atelier, user } = await getActiveAtelier();
  if (memberId === user.id || !await hasAtelierPermission(supabase, atelier.id, "team.manage")) return;

  const { data: current } = await supabase
    .from("atelier_members")
    .select("role")
    .eq("atelier_id", atelier.id)
    .eq("user_id", memberId)
    .maybeSingle();

  if (!current || current.role === "owner") return;

  await supabase
    .from("atelier_members")
    .update({ role: nextRole })
    .eq("atelier_id", atelier.id)
    .eq("user_id", memberId)
    .neq("role", "owner");

  revalidatePath("/atelier/equipe");
}

export async function removeAtelierMember(formData: FormData): Promise<void> {
  const memberId = String(formData.get("member_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return;

  const { supabase, atelier, user } = await getActiveAtelier();
  if (memberId === user.id || !await hasAtelierPermission(supabase, atelier.id, "team.manage")) return;

  const { data: current } = await supabase
    .from("atelier_members")
    .select("role")
    .eq("atelier_id", atelier.id)
    .eq("user_id", memberId)
    .maybeSingle();

  if (!current || current.role === "owner") return;

  await supabase
    .from("atelier_members")
    .delete()
    .eq("atelier_id", atelier.id)
    .eq("user_id", memberId)
    .neq("role", "owner");

  revalidatePath("/atelier/equipe");
}
