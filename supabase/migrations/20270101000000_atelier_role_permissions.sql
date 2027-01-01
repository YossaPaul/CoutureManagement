-- CoutureFlow: role-based permissions for atelier members.
-- Apply only after review in a staging database; this file is intentionally not
-- executed against the connected production Supabase project.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.has_atelier_role(
  target_atelier uuid,
  allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.atelier_members am
      where am.atelier_id = target_atelier
        and am.user_id = (select auth.uid())
        and am.role = any(allowed_roles)
    );
$$;

revoke all on function private.has_atelier_role(uuid, text[]) from public, anon;
grant execute on function private.has_atelier_role(uuid, text[]) to authenticated;

-- Replace broad member-write policies with role-aware policies.
drop policy if exists clients_manage_atelier on public.clients;
create policy clients_select_members on public.clients
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor','assistant']));
create policy clients_insert_staff on public.clients
for insert to authenticated
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy clients_update_staff on public.clients
for update to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor']))
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy clients_delete_managers on public.clients
for delete to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));

drop policy if exists models_manage_atelier on public.models;
create policy models_select_members on public.models
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor','assistant']));
create policy models_insert_staff on public.models
for insert to authenticated
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy models_update_staff on public.models
for update to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor']))
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy models_delete_managers on public.models
for delete to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));

drop policy if exists orders_manage_atelier on public.orders;
create policy orders_select_members on public.orders
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor','assistant']));
create policy orders_insert_staff on public.orders
for insert to authenticated
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy orders_update_staff on public.orders
for update to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor']))
with check (private.has_atelier_role(atelier_id, array['owner','manager','tailor']));
create policy orders_delete_managers on public.orders
for delete to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));

drop policy if exists measurements_manage_atelier on public.measurement_profiles;
create policy measurements_select_members on public.measurement_profiles
for select to authenticated
using (exists (
  select 1 from public.clients c
  where c.id = measurement_profiles.client_id
    and private.has_atelier_role(c.atelier_id, array['owner','manager','tailor','assistant'])
));
create policy measurements_insert_staff on public.measurement_profiles
for insert to authenticated
with check (exists (
  select 1 from public.clients c
  where c.id = measurement_profiles.client_id
    and private.has_atelier_role(c.atelier_id, array['owner','manager','tailor'])
));
create policy measurements_update_staff on public.measurement_profiles
for update to authenticated
using (exists (
  select 1 from public.clients c
  where c.id = measurement_profiles.client_id
    and private.has_atelier_role(c.atelier_id, array['owner','manager','tailor'])
))
with check (exists (
  select 1 from public.clients c
  where c.id = measurement_profiles.client_id
    and private.has_atelier_role(c.atelier_id, array['owner','manager','tailor'])
));
create policy measurements_delete_managers on public.measurement_profiles
for delete to authenticated
using (exists (
  select 1 from public.clients c
  where c.id = measurement_profiles.client_id
    and private.has_atelier_role(c.atelier_id, array['owner','manager'])
));

drop policy if exists expenses_manage_atelier on public.expenses;
create policy expenses_select_finance on public.expenses
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy expenses_insert_finance on public.expenses
for insert to authenticated
with check (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy expenses_update_finance on public.expenses
for update to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']))
with check (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy expenses_delete_finance on public.expenses
for delete to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));

drop policy if exists payments_manage_atelier on public.payments;
create policy payments_select_finance on public.payments
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy payments_insert_finance on public.payments
for insert to authenticated
with check (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy payments_update_finance on public.payments
for update to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']))
with check (private.has_atelier_role(atelier_id, array['owner','manager']));
create policy payments_delete_finance on public.payments
for delete to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager']));

drop policy if exists history_manage_atelier on public.order_status_history;
create policy history_select_members on public.order_status_history
for select to authenticated
using (exists (
  select 1 from public.orders o
  where o.id = order_status_history.order_id
    and private.has_atelier_role(o.atelier_id, array['owner','manager','tailor','assistant'])
));
create policy history_insert_staff on public.order_status_history
for insert to authenticated
with check (exists (
  select 1 from public.orders o
  where o.id = order_status_history.order_id
    and private.has_atelier_role(o.atelier_id, array['owner','manager','tailor'])
));

-- Team membership is visible to workshop members; only the owner manages it.
drop policy if exists members_manage_owner on public.atelier_members;
drop policy if exists members_select_same_atelier on public.atelier_members;
drop policy if exists members_insert_staff on public.atelier_members;
drop policy if exists members_update_staff on public.atelier_members;
drop policy if exists members_delete_staff on public.atelier_members;
create policy members_select_same_atelier on public.atelier_members
for select to authenticated
using (private.has_atelier_role(atelier_id, array['owner','manager','tailor','assistant']));
create policy members_insert_staff on public.atelier_members
for insert to authenticated
with check (
  role in ('manager','tailor','assistant')
  and exists (select 1 from public.ateliers a
              where a.id = atelier_members.atelier_id and a.owner_id = (select auth.uid()))
);
create policy members_update_staff on public.atelier_members
for update to authenticated
using (
  role <> 'owner'
  and exists (select 1 from public.ateliers a
              where a.id = atelier_members.atelier_id and a.owner_id = (select auth.uid()))
)
with check (
  role in ('manager','tailor','assistant')
  and exists (select 1 from public.ateliers a
              where a.id = atelier_members.atelier_id and a.owner_id = (select auth.uid()))
);
create policy members_delete_staff on public.atelier_members
for delete to authenticated
using (
  role <> 'owner'
  and exists (select 1 from public.ateliers a
              where a.id = atelier_members.atelier_id and a.owner_id = (select auth.uid()))
);

-- Restrict the transactional RPCs too: RLS alone does not protect SECURITY INVOKER
-- functions that perform several writes in one transaction.
create or replace function public.record_order_payment(
  p_order_id uuid, p_amount numeric, p_method text
)
returns void
language plpgsql
set search_path = 'public'
as $function$
declare
  v_order public.orders%rowtype;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Payment amount must be positive'; end if;
  if p_method is null or p_method not in ('cash','mobile_money','bank_transfer','other') then
    raise exception 'Unsupported payment method';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not private.has_atelier_role(v_order.atelier_id, array['owner','manager']) then
    raise exception 'Order not found or finance access denied';
  end if;
  if p_amount > (v_order.total_amount - v_order.deposit_amount) then
    raise exception 'Payment exceeds outstanding order balance';
  end if;
  insert into public.payments (atelier_id,order_id,client_id,amount,method,status,paid_at)
  values (v_order.atelier_id,v_order.id,v_order.client_id,p_amount,p_method,'paid',now());
  update public.orders
     set deposit_amount = deposit_amount + p_amount, updated_at = now()
   where id = v_order.id;
end;
$function$;

create or replace function public.update_order_status_with_history(
  p_order_id uuid, p_status text, p_note text default null
)
returns void
language plpgsql
set search_path = 'public'
as $function$
declare
  v_order public.orders%rowtype;
  v_user_id uuid := auth.uid();
  v_allowed_statuses text[] := array['pending','confirmed','in_progress','fitting','ready','delivered','cancelled'];
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_status is null or not (p_status = any(v_allowed_statuses)) then
    raise exception 'Unsupported order status';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not private.has_atelier_role(v_order.atelier_id, array['owner','manager','tailor']) then
    raise exception 'Order not found or order access denied';
  end if;
  update public.orders set status=p_status, updated_at=now() where id=v_order.id;
  insert into public.order_status_history(order_id,status,note,changed_by)
  values (v_order.id,p_status,nullif(trim(coalesce(p_note,'')),''),v_user_id);
end;
$function$;

-- Creating an order with an initial payment requires both operational and finance rights.
create or replace function public.create_order_with_initial_payment(
  p_client_id uuid, p_reference text, p_description text,
  p_total_amount numeric, p_initial_payment numeric,
  p_payment_method text, p_due_date date
)
returns uuid
language plpgsql
set search_path = 'public'
as $function$
declare
  v_atelier_id uuid;
  v_order_id uuid;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_reference is null or length(trim(p_reference)) < 2 or length(p_reference) > 60 then
    raise exception 'Invalid order reference';
  end if;
  if p_total_amount is null or p_total_amount < 0 or p_initial_payment is null
     or p_initial_payment < 0 or p_initial_payment > p_total_amount then
    raise exception 'Invalid order amounts';
  end if;
  select c.atelier_id into v_atelier_id
    from public.clients c
   where c.id=p_client_id
     and private.has_atelier_role(c.atelier_id,array['owner','manager','tailor']);
  if not found then raise exception 'Client not found or access denied'; end if;
  if p_initial_payment > 0 then
    if not private.has_atelier_role(v_atelier_id,array['owner','manager']) then
      raise exception 'Finance access denied for initial payment';
    end if;
    if p_payment_method is null or p_payment_method not in ('cash','mobile_money','bank_transfer','other') then
      raise exception 'Unsupported initial payment method';
    end if;
  end if;
  insert into public.orders(atelier_id,client_id,reference,description,status,total_amount,deposit_amount,due_date)
  values(v_atelier_id,p_client_id,trim(p_reference),nullif(trim(coalesce(p_description,'')),''),'pending',p_total_amount,0,p_due_date)
  returning id into v_order_id;
  insert into public.order_status_history(order_id,status,note,changed_by)
  values(v_order_id,'pending','Commande créée',v_user_id);
  if p_initial_payment > 0 then
    insert into public.payments(atelier_id,order_id,client_id,amount,method,status,paid_at)
    values(v_atelier_id,v_order_id,p_client_id,p_initial_payment,p_payment_method,'paid',now());
    update public.orders set deposit_amount=p_initial_payment,updated_at=now() where id=v_order_id;
  end if;
  return v_order_id;
end;
$function$;

-- Trigger-only function: callers must not be able to invoke it directly.
revoke all on function public.add_atelier_owner() from public, anon, authenticated;
