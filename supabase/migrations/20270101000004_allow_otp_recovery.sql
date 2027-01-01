-- Allow recovery if the OTP was consumed but Supabase Auth confirmation failed.
-- A confirmed account cannot request another code because the API checks email_confirmed_at first.
create or replace function public.issue_email_verification_code(p_user_id uuid,p_email text,p_code_hash text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.email_verification_codes%rowtype;
  v_now timestamptz := now();
begin
  if p_user_id is null or p_email is null or length(trim(p_email)) < 3
     or p_code_hash is null or length(p_code_hash) <> 64 then
    return 'invalid';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select * into v_row
    from public.email_verification_codes
   where user_id = p_user_id
   for update;

  if found then
    if v_row.sent_at > v_now - interval '60 seconds' then return 'cooldown'; end if;
    if v_row.window_started_at > v_now - interval '1 hour' and v_row.send_count >= 5 then
      return 'rate_limited';
    end if;

    update public.email_verification_codes
       set email = lower(trim(p_email)),
           code_hash = p_code_hash,
           expires_at = v_now + interval '10 minutes',
           attempts = 0,
           sent_at = v_now,
           window_started_at = case
             when v_row.window_started_at <= v_now - interval '1 hour' then v_now
             else v_row.window_started_at
           end,
           send_count = case
             when v_row.window_started_at <= v_now - interval '1 hour' then 1
             else v_row.send_count + 1
           end,
           used_at = null
     where user_id = p_user_id;
  else
    insert into public.email_verification_codes
      (user_id, email, code_hash, expires_at, attempts, sent_at, window_started_at, send_count)
    values
      (p_user_id, lower(trim(p_email)), p_code_hash,
       v_now + interval '10 minutes', 0, v_now, v_now, 1);
  end if;

  return 'ok';
end;
$$;

revoke all on function public.issue_email_verification_code(uuid,text,text) from public,anon,authenticated;
grant execute on function public.issue_email_verification_code(uuid,text,text) to service_role;
