-- Sucursal en encuestas y quejas (selector obligatorio en el formulario).
-- Nullable para no romper los registros anteriores: solo los ven administradores.
alter table public.encuestas
  add column if not exists sucursal text
  check (sucursal in ('hidalgo', 'pino_suarez', 'boulevard'));

alter table public.quejas
  add column if not exists sucursal text
  check (sucursal in ('hidalgo', 'pino_suarez', 'boulevard'));

-- Cada sucursal lee solo sus propias encuestas y quejas.
create policy "sucursales leen sus encuestas" on public.encuestas
  for select to authenticated using (sucursal = public.mi_sucursal());

create policy "sucursales leen sus quejas" on public.quejas
  for select to authenticated using (sucursal = public.mi_sucursal());
