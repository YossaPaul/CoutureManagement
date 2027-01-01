-- Client appointment requests and in-app atelier notifications.
create table public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  requested_at timestamptz not null,
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled')),
  staff_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointment_requests_note_length check (note is null or length(note) <= 500),
  constraint appointment_requests_staff_note_length check (staff_note is null or length(staff_note) <= 500)
);
create index appointment_requests_atelier_status_idx on public.appointment_requests(atelier_id,status,requested_at);
create index appointment_requests_client_created_idx on public.appointment_requests(client_id,created_at desc);
alter table public.appointment_requests enable row level security;
create table public.atelier_notifications (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  type text not null check (type in ('appointment_requested','appointment_updated')),
  title text not null,
  body text not null,
  link text not null default '/atelier/rendez-vous',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index atelier_notifications_unread_idx on public.atelier_notifications(atelier_id,created_at desc) where read_at is null;
alter table public.atelier_notifications enable row level security;
revoke all on public.appointment_requests from public,anon,authenticated;
revoke all on public.atelier_notifications from public,anon;
grant select on public.appointment_requests to authenticated;
grant select,update on public.atelier_notifications to authenticated;
create policy appointment_requests_staff_select on public.appointment_requests for select to authenticated
using (private.has_atelier_role(atelier_id,array['owner','manager','tailor','assistant']));
create policy atelier_notifications_staff_select on public.atelier_notifications for select to authenticated
using (private.has_atelier_role(atelier_id,array['owner','manager','tailor','assistant']));
create policy atelier_notifications_staff_update on public.atelier_notifications for update to authenticated
using (private.has_atelier_role(atelier_id,array['owner','manager','tailor','assistant']))
with check (private.has_atelier_role(atelier_id,array['owner','manager','tailor','assistant']));
create or replace function public.create_client_appointment_request(p_client_id uuid,p_requested_at timestamptz,p_note text default null)
returns uuid language plpgsql security definer set search_path = '' as $function$
declare v_atelier_id uuid; v_client_name text; v_id uuid;
begin
 if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
 if p_requested_at is null or p_requested_at < now()+interval '1 hour' or p_requested_at > now()+interval '90 days' then raise exception 'Requested date must be between 1 hour and 90 days from now'; end if;
 if length(coalesce(p_note,''))>500 then raise exception 'Note too long'; end if;
 select c.atelier_id,c.full_name into v_atelier_id,v_client_name from public.clients c where c.id=p_client_id and c.user_id=(select auth.uid());
 if not found then raise exception 'Client profile not found'; end if;
 insert into public.appointment_requests(atelier_id,client_id,requested_at,note) values(v_atelier_id,p_client_id,p_requested_at,nullif(trim(coalesce(p_note,'')),'')) returning id into v_id;
 insert into public.atelier_notifications(atelier_id,type,title,body) values(v_atelier_id,'appointment_requested','Nouvelle demande de rendez-vous','Demande envoyée par '||coalesce(v_client_name,'un client')||'.');
 return v_id;
end; $function$;
revoke all on function public.create_client_appointment_request(uuid,timestamptz,text) from public,anon;
grant execute on function public.create_client_appointment_request(uuid,timestamptz,text) to authenticated;
create or replace function public.update_appointment_request(p_request_id uuid,p_status text,p_staff_note text default null)
returns void language plpgsql security invoker set search_path = 'public,private' as $function$
declare v_request public.appointment_requests%rowtype;
begin
 if p_status not in ('approved','rejected','cancelled') then raise exception 'Invalid appointment status'; end if;
 select * into v_request from public.appointment_requests where id=p_request_id for update;
 if not found or not private.has_atelier_role(v_request.atelier_id,array['owner','manager','assistant']) then raise exception 'Appointment access denied'; end if;
 if v_request.status<>'pending' then raise exception 'Appointment already processed'; end if;
 if length(coalesce(p_staff_note,''))>500 then raise exception 'Note too long'; end if;
 update public.appointment_requests set status=p_status,staff_note=nullif(trim(coalesce(p_staff_note,'')),''),updated_at=now() where id=p_request_id;
 insert into public.atelier_notifications(atelier_id,type,title,body) values(v_request.atelier_id,'appointment_updated','Demande de rendez-vous mise à jour','Une demande de rendez-vous a été '||case p_status when 'approved' then 'acceptée' when 'rejected' then 'refusée' else 'annulée' end||'.');
end; $function$;
revoke all on function public.update_appointment_request(uuid,text,text) from public,anon;
grant execute on function public.update_appointment_request(uuid,text,text) to authenticated;
create or replace function public.get_client_portal_data()
returns jsonb language sql stable security definer set search_path = '' as $function$
 select jsonb_build_object('clients',coalesce((
  select jsonb_agg(jsonb_build_object(
   'client_id',c.id,'client_name',c.full_name,'atelier_name',a.name,
   'orders',coalesce((select jsonb_agg(jsonb_build_object('id',o.id,'reference',o.reference,'description',o.description,'status',o.status,'due_date',o.due_date,'created_at',o.created_at,'history',coalesce((select jsonb_agg(jsonb_build_object('status',h.status,'created_at',h.created_at) order by h.created_at asc) from public.order_status_history h where h.order_id=o.id),'[]'::jsonb)) order by o.created_at desc) from public.orders o where o.client_id=c.id and o.atelier_id=c.atelier_id),'[]'::jsonb),
   'measurements',coalesce((select jsonb_agg(jsonb_build_object('label',m.label,'measurements',m.measurements,'created_at',m.created_at) order by m.created_at desc) from public.measurement_profiles m where m.client_id=c.id),'[]'::jsonb),
   'appointments',coalesce((select jsonb_agg(jsonb_build_object('id',ar.id,'requested_at',ar.requested_at,'note',ar.note,'status',ar.status,'staff_note',ar.staff_note,'created_at',ar.created_at) order by ar.created_at desc) from public.appointment_requests ar where ar.client_id=c.id and ar.atelier_id=c.atelier_id),'[]'::jsonb)
  ) order by c.created_at desc) from public.clients c join public.ateliers a on a.id=c.atelier_id where c.user_id=(select auth.uid())
 ),'[]'::jsonb));
$function$;
revoke all on function public.get_client_portal_data() from public,anon;
grant execute on function public.get_client_portal_data() to authenticated;
comment on function public.get_client_portal_data() is 'Returns customer-visible orders, measurements and appointment requests for client rows linked to auth.uid().';