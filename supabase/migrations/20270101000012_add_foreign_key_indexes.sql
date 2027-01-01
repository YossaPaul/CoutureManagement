-- Add covering indexes for foreign keys identified by the Supabase performance advisor.
-- These indexes improve joins and parent-row updates/deletes without changing access rules.

create index if not exists idx_atelier_invitations_auth_user_id
  on public.atelier_invitations (auth_user_id);
create index if not exists idx_atelier_invitations_invited_by
  on public.atelier_invitations (invited_by);
create index if not exists idx_ateliers_owner_id
  on public.ateliers (owner_id);
create index if not exists idx_clients_user_id
  on public.clients (user_id);
create index if not exists idx_measurement_profiles_client_id
  on public.measurement_profiles (client_id);
create index if not exists idx_models_atelier_id
  on public.models (atelier_id);
create index if not exists idx_order_status_history_changed_by
  on public.order_status_history (changed_by);
create index if not exists idx_order_status_history_order_id
  on public.order_status_history (order_id);
create index if not exists idx_orders_model_id
  on public.orders (model_id);
create index if not exists idx_payments_client_id
  on public.payments (client_id);
create index if not exists idx_payments_order_id
  on public.payments (order_id);
