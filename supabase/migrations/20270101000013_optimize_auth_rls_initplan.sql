-- Optimize auth.uid() evaluation in RLS policies without changing their logic.
drop policy if exists ateliers_insert_owner on public.ateliers;
create policy ateliers_insert_owner on public.ateliers
for insert to authenticated
with check (owner_id = (select auth.uid()));

drop policy if exists ateliers_update_owner on public.ateliers;
create policy ateliers_update_owner on public.ateliers
for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self on public.profiles
for insert to authenticated
with check (id = (select auth.uid()));

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles
for select to authenticated
using (id = (select auth.uid()));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));
