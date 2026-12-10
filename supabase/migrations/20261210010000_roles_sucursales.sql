-- Roles del panel:
-- - admins (tabla admins): ven pedidos, quejas y encuestas (políticas de 20261208010000).
-- - sucursales (tabla sucursal_usuarios): solo ven los pedidos de su sucursal.
-- Las encuestas y quejas no tienen sucursal, así que las cuentas de sucursal no las ven.

create table if not exists public.sucursal_usuarios (
  user_id uuid primary key references auth.users(id) on delete cascade,
  sucursal text not null check (sucursal in ('hidalgo', 'pino_suarez', 'boulevard'))
);
alter table public.sucursal_usuarios enable row level security;
-- Sin políticas: se administra desde el dashboard de Supabase.

create or replace function public.mi_sucursal()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select su.sucursal from public.sucursal_usuarios su where su.user_id = (select auth.uid());
$$;
revoke execute on function public.mi_sucursal() from public, anon;
grant execute on function public.mi_sucursal() to authenticated;

create or replace function public.mi_rol()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object('admin', public.es_admin(), 'sucursal', public.mi_sucursal());
$$;
revoke execute on function public.mi_rol() from public, anon;
grant execute on function public.mi_rol() to authenticated;

create policy "sucursales leen sus pedidos" on public.pedidos
  for select to authenticated using (sucursal = public.mi_sucursal());

-- Cuentas de administración
insert into public.admins (user_id)
select id from auth.users
where email in ('administracion@carnicerias-rla.com', 'administracion2@carnicerias-rla.com')
on conflict do nothing;

-- Cuentas de sucursal
insert into public.sucursal_usuarios (user_id, sucursal)
select id, 'hidalgo' from auth.users where email = 'hidalgo@carnicerias-rla.com'
union all
select id, 'boulevard' from auth.users where email = 'boulevard@carnicerias-rla.com'
union all
select id, 'pino_suarez' from auth.users where email = 'pino_suarez@carnicerias-rla.com'
on conflict do nothing;
