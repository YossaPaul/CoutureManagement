-- CoutureFlow: secure employee invitations.
-- Apply only on staging after reviewing the role-permission migration.

create table if not exists public.atelier_invitations (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  email text not null check (length(email) between 3 and 254),
  role text not null check (role in ('manager','tailor','assistant')),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  invited_by uuid not null references auth.users(id),
  status text not null default 'pending' check (status in ('pending','accepted','revoked','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  unique (atelier_id, auth_user_id)
);

create unique index if not exists atelier_invitations_one_pending_email
  on public.atelier_invitations (atelier_id, lower(email))
  where status = 'pending';

alter table public.atelier_invitations enable row level security;
revoke all on public.atelier_invitations from anon, authenticated;
grant select on public.atelier_invitations to authenticated;

create policy atelier_invitations_owner_read
  on public.atelier_invitations
  for select to authenticated
  using (
    exists (
      select 1 from public.ateliers a
      where a.id = atelier_invitations.atelier_id
        and a.owner_id = (select auth.uid())
    )
  );

create or replace function public.accept_atelier_invitation()
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := lower(coalesce((select auth.jwt())->>'email', ''));
  v_invitation public.atelier_invitations%rowtype;
begin
  if v_user_id is null or v_email = '' then
    raise exception 'Authentication required';
  end if;

  select * into v_invitation
    from public.atelier_invitations
   where auth_user_id = v_user_id
     and lower(email) = v_email
     and status = 'pending'
     and expires_at > now()
   for update;

  if not found then
    raise exception 'No valid invitation found for this account';
  end if;

  insert into public.atelier_members (atelier_id, user_id, role)
  values (v_invitation.atelier_id, v_user_id, v_invitation.role)
  on conflict do nothing;

  update public.atelier_invitations
     set status = 'accepted', accepted_at = now()
   where id = v_invitation.id;

  return v_invitation.atelier_id;
end;
$function$;

revoke all on function public.accept_atelier_invitation() from public, anon;
grant execute on function public.accept_atelier_invitation() to authenticated;
