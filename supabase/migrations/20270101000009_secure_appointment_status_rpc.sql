revoke update on public.appointment_requests from authenticated;
drop policy if exists appointment_requests_staff_update on public.appointment_requests;
create or replace function public.update_appointment_request(
  p_request_id uuid,
  p_status text,
  p_staff_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_request public.appointment_requests%rowtype;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if p_status not in ('approved','rejected') then
    raise exception 'Invalid appointment status';
  end if;
  if length(coalesce(p_staff_note,'')) > 500 then
    raise exception 'Note too long';
  end if;

  select * into v_request
    from public.appointment_requests
   where id = p_request_id
   for update;

  if not found or not private.has_atelier_role(
    v_request.atelier_id,
    array['owner','manager','assistant']
  ) then
    raise exception 'Appointment access denied';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'Appointment already processed';
  end if;

  update public.appointment_requests
     set status = p_status,
         staff_note = nullif(trim(coalesce(p_staff_note,'')), ''),
         updated_at = now()
   where id = p_request_id;

  insert into public.atelier_notifications(atelier_id,type,title,body)
  values (
    v_request.atelier_id,
    'appointment_updated',
    'Demande de rendez-vous mise à jour',
    'Une demande de rendez-vous a été ' ||
      case p_status when 'approved' then 'acceptée' else 'refusée' end || '.'
  );
end;
$function$;
revoke all on function public.update_appointment_request(uuid,text,text) from public,anon;
grant execute on function public.update_appointment_request(uuid,text,text) to authenticated;