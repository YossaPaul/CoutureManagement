"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getActiveAtelier } from "@/lib/atelier";
import { hasAtelierPermission, type AtelierRole } from "@/lib/atelier-permissions";
import { createAdminClient } from "@/lib/supabase/admin";

const assignableRoles: AtelierRole[] = ["manager", "tailor", "assistant"];

function teamRedirect(code: string): never {
  redirect(`/atelier/equipe?invite=${encodeURIComponent(code)}`);
}

export async function inviteAtelierMember(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "");

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    teamRedirect("invalid_email");
  }
  if (!assignableRoles.includes(role as AtelierRole)) teamRedirect("invalid_role");

  const { supabase, atelier, user } = await getActiveAtelier();
  if (!await hasAtelierPermission(supabase, atelier.id, "team.manage")) {
    teamRedirect("forbidden");
  }

  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch {
    teamRedirect("admin_config");
  }

  const { data: existingInvite, error: lookupError } = await admin
    .from("atelier_invitations")
    .select("id,status")
    .eq("atelier_id", atelier.id)
    .eq("email", email)
    .eq("status", "pending")
    .maybeSingle();

  if (lookupError) teamRedirect("database");
  if (existingInvite) teamRedirect("already_pending");

  const { data: acceptedInvite, error: acceptedLookupError } = await admin
    .from("atelier_invitations")
    .select("id")
    .eq("atelier_id", atelier.id)
    .eq("email", email)
    .eq("status", "accepted")
    .maybeSingle();

  if (acceptedLookupError) teamRedirect("database");
  if (acceptedInvite) teamRedirect("already_member");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
    || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const redirectTo = new URL("/auth/confirm?next=%2Fatelier%2Fequipe", siteUrl).toString();

  const { data: invitation, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo,
  });

  if (inviteError || !invitation.user) {
    const message = inviteError?.message.toLowerCase() ?? "";
    if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
      teamRedirect("account_exists");
    }
    teamRedirect("email_failed");
  }

  const { error: insertError } = await admin.from("atelier_invitations").insert({
    atelier_id: atelier.id,
    email,
    role,
    auth_user_id: invitation.user.id,
    invited_by: user.id,
  });

  if (insertError) {
    // Do not delete the Auth user here: the email may already have been delivered.
    teamRedirect("invite_record_failed");
  }

  revalidatePath("/atelier/equipe");
  teamRedirect("sent");
}
