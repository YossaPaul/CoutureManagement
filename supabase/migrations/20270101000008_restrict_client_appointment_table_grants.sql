revoke all on public.appointment_requests from authenticated;
grant select on public.appointment_requests to authenticated;
grant update (status,staff_note,updated_at) on public.appointment_requests to authenticated;
revoke all on public.atelier_notifications from authenticated;
grant select on public.atelier_notifications to authenticated;
grant update (read_at) on public.atelier_notifications to authenticated;