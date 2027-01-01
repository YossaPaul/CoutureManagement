-- Resend-only email OTP verification for CoutureFlow.
create table if not exists public.email_verification_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts >= 0 and attempts <= 5),
  sent_at timestamptz not null,
  window_started_at timestamptz not null,
  send_count integer not null default 1 check (send_count >= 1),
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.email_verification_codes enable row level security;
revoke all on table public.email_verification_codes from public, anon, authenticated;
grant select, insert, update, delete on table public.email_verification_codes to service_role;

create or replace function public.issue_email_verification_code(p_user_id uuid,p_email text,p_code_hash text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_row public.email_verification_codes%rowtype; v_now timestamptz := now();
begin
  if p_user_id is null or p_email is null or length(trim(p_email)) < 3 or p_code_hash is null or length(p_code_hash) <> 64 then return 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select * into v_row from public.email_verification_codes where user_id=p_user_id for update;
  if found then
    if v_row.used_at is not null then return 'already_used'; end if;
    if v_row.sent_at > v_now - interval '60 seconds' then return 'cooldown'; end if;
    if v_row.window_started_at > v_now - interval '1 hour' and v_row.send_count >= 5 then return 'rate_limited'; end if;
    update public.email_verification_codes set email=lower(trim(p_email)),code_hash=p_code_hash,
      expires_at=v_now+interval '10 minutes',attempts=0,sent_at=v_now,
      window_started_at=case when v_row.window_started_at <= v_now-interval '1 hour' then v_now else v_row.window_started_at end,
      send_count=case when v_row.window_started_at <= v_now-interval '1 hour' then 1 else v_row.send_count+1 end,
      used_at=null where user_id=p_user_id;
  else
    insert into public.email_verification_codes(user_id,email,code_hash,expires_at,attempts,sent_at,window_started_at,send_count)
    values(p_user_id,lower(trim(p_email)),p_code_hash,v_now+interval '10 minutes',0,v_now,v_now,1);
  end if;
  return 'ok';
end; $$;

create or replace function public.consume_email_verification_code(p_email text,p_code_hash text)
returns table(status text,user_id uuid) language plpgsql security definer set search_path = '' as $$
declare v_row public.email_verification_codes%rowtype;
begin
  select * into v_row from public.email_verification_codes where email=lower(trim(p_email)) for update;
  if not found then return query select 'invalid'::text,null::uuid; return; end if;
  if v_row.used_at is not null then return query select 'already_used'::text,null::uuid; return; end if;
  if v_row.expires_at <= now() then return query select 'expired'::text,null::uuid; return; end if;
  if v_row.attempts >= 5 then return query select 'rate_limited'::text,null::uuid; return; end if;
  if v_row.code_hash <> p_code_hash then
    update public.email_verification_codes set attempts=attempts+1 where user_id=v_row.user_id;
    return query select 'invalid'::text,null::uuid; return;
  end if;
  update public.email_verification_codes set used_at=now() where user_id=v_row.user_id;
  return query select 'ok'::text,v_row.user_id;
end; $$;

revoke all on function public.issue_email_verification_code(uuid,text,text) from public,anon,authenticated;
revoke all on function public.consume_email_verification_code(text,text) from public,anon,authenticated;
grant execute on function public.issue_email_verification_code(uuid,text,text) to service_role;
grant execute on function public.consume_email_verification_code(text,text) to service_role;
