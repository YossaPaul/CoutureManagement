-- Customer portal: link verified accounts to matching client records and expose a narrow read-only payload.
-- Existing staff RLS policies remain unchanged. Customers receive no direct table SELECT access.

create or replace function public.get_client_portal_data()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select jsonb_build_object(
    'clients',
    coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'client_id', c.id,
          'client_name', c.full_name,
          'atelier_name', a.name,
          'orders', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'id', o.id,
                'reference', o.reference,
                'description', o.description,
                'status', o.status,
                'due_date', o.due_date,
                'created_at', o.created_at,
                'history', coalesce((
                  select jsonb_agg(jsonb_build_object(
                    'status', h.status,
                    'created_at', h.created_at
                  ) order by h.created_at asc)
                  from public.order_status_history h
                  where h.order_id = o.id
                ), '[]'::jsonb)
              ) order by o.created_at desc
            )
            from public.orders o
            where o.client_id = c.id and o.atelier_id = c.atelier_id
          ), '[]'::jsonb),
          'measurements', coalesce((
            select jsonb_agg(jsonb_build_object(
              'label', m.label,
              'measurements', m.measurements,
              'created_at', m.created_at
            ) order by m.created_at desc)
            from public.measurement_profiles m
            where m.client_id = c.id
          ), '[]'::jsonb)
        ) order by c.created_at desc
      )
      from public.clients c
      join public.ateliers a on a.id = c.atelier_id
      where c.user_id = (select auth.uid())
    ), '[]'::jsonb)
  );
$function$;

revoke all on function public.get_client_portal_data() from public, anon;
grant execute on function public.get_client_portal_data() to authenticated;

comment on function public.get_client_portal_data() is
  'Returns only customer-visible order progress and measurements for client rows linked to auth.uid().';

create or replace function public.link_verified_client_profiles(p_user_id uuid, p_email text)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  linked_count integer;
begin
  if p_user_id is null or p_email is null or length(trim(p_email)) < 3 then
    raise exception 'Invalid verified identity';
  end if;
  update public.clients
     set user_id = p_user_id
   where lower(email) = lower(trim(p_email))
     and (user_id is null or user_id = p_user_id);
  get diagnostics linked_count = row_count;
  return linked_count;
end;
$function$;

revoke all on function public.link_verified_client_profiles(uuid, text) from public, anon, authenticated;
grant execute on function public.link_verified_client_profiles(uuid, text) to service_role;
