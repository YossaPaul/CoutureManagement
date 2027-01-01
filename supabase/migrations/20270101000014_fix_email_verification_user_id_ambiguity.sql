-- Fix PL/pgSQL ambiguity between RETURNS TABLE output column user_id
-- and public.email_verification_codes.user_id.
create or replace function public.consume_email_verification_code(p_email text, p_code_hash text)
returns table(status text, user_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.email_verification_codes%rowtype;
begin
  select evc.*
    into v_row
    from public.email_verification_codes as evc
   where evc.email = lower(trim(p_email))
   for update;

  if not found then
    return query select 'invalid'::text, null::uuid;
    return;
  end if;

  if v_row.used_at is not null then
    return query select 'already_used'::text, null::uuid;
    return;
  end if;

  if v_row.expires_at <= now() then
    return query select 'expired'::text, null::uuid;
    return;
  end if;

  if v_row.attempts >= 5 then
    return query select 'rate_limited'::text, null::uuid;
    return;
  end if;

  if v_row.code_hash <> p_code_hash then
    update public.email_verification_codes as evc
       set attempts = evc.attempts + 1
     where evc.user_id = v_row.user_id;
    return query select 'invalid'::text, null::uuid;
    return;
  end if;

  update public.email_verification_codes as evc
     set used_at = now()
   where evc.user_id = v_row.user_id;

  return query select 'ok'::text, v_row.user_id;
end;
$$;

revoke all on function public.consume_email_verification_code(text,text) from public, anon, authenticated;
grant execute on function public.consume_email_verification_code(text,text) to service_role;
