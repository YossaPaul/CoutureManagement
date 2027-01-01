grant update on public.appointment_requests to authenticated;
drop policy if exists appointment_requests_staff_update on public.appointment_requests;
create policy appointment_requests_staff_update on public.appointment_requests
for update to authenticated
using (private.has_atelier_role(atelier_id,array['owner','manager','assistant']))
with check (private.has_atelier_role(atelier_id,array['owner','manager','assistant']));
revoke update on public.atelier_notifications from authenticated;
grant update (read_at) on public.atelier_notifications to authenticated;