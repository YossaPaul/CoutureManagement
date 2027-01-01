-- Restrict transactional RPC execution to authenticated users.
-- Apply on staging first; do not apply to production without explicit approval.

revoke all on function public.record_order_payment(uuid, numeric, text) from public, anon;
grant execute on function public.record_order_payment(uuid, numeric, text) to authenticated;

revoke all on function public.update_order_status_with_history(uuid, text, text) from public, anon;
grant execute on function public.update_order_status_with_history(uuid, text, text) to authenticated;

revoke all on function public.create_order_with_initial_payment(uuid, text, text, numeric, numeric, text, date) from public, anon;
grant execute on function public.create_order_with_initial_payment(uuid, text, text, numeric, numeric, text, date) to authenticated;
