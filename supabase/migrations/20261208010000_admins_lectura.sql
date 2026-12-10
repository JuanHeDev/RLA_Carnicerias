-- Solo administradores (tabla admins) pueden leer pedidos, encuestas y quejas.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
-- Sin políticas en admins: se administra desde el dashboard de Supabase.

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;

create policy "admins leen pedidos" on public.pedidos for select to authenticated using (public.es_admin());
create policy "admins leen encuestas" on public.encuestas for select to authenticated using (public.es_admin());
create policy "admins leen quejas" on public.quejas for select to authenticated using (public.es_admin());

-- Administrador inicial (cuenta del dueño):
insert into public.admins (user_id) values ('1b5fa746-13f7-44ed-ae04-61637b8a865e');
