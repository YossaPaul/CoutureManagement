create or replace function public.create_client_appointment_request(
  p_client_id uuid,
  p_requested_at timestamptz,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_atelier_id uuid;
  v_client_name text;
  v_id uuid;
  v_recent_count integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if p_requested_at is null
     or p_requested_at < now() + interval '1 hour'
     or p_requested_at > now() + interval '90 days' then
    raise exception 'Requested date must be between 1 hour and 90 days from now';
  end if;
  if length(coalesce(p_note,'')) > 500 then
    raise exception 'Note too long';
  end if;

  select c.atelier_id,c.full_name
    into v_atelier_id,v_client_name
    from public.clients c
   where c.id = p_client_id
     and c.user_id = (select auth.uid())
   for update;
  if not found then
    raise exception 'Client profile not found';
  end if;

  select count(*) into v_recent_count
    from public.appointment_requests ar
   where ar.client_id = p_client_id
     and ar.created_at > now() - interval '24 hours';
  if v_recent_count >= 3 then
    raise exception 'Appointment request limit reached';
  end if;

  insert into public.appointment_requests(atelier_id,client_id,requested_at,note)
  values(v_atelier_id,p_client_id,requested_at,nullif(trim(coalesce(p_note,'')),'')) returning id into v_id;
  insert into public.atelier_notifications(atelier_id,type,title,body)
  values(v_atelier_id,'appointment_requested','Nouvelle demande de rendez-vous',
    'Demande envoyée par ' || coalesce(v_client_name,'un client') || '.');
  return v_id;
end;
$function$;
revoke all on function public.create_client_appointment_request(uuid,timestamptz,text) from public,anon;
grant execute on function public.create_client_appointment_request(uuid,timestamptz,text) to authenticated;