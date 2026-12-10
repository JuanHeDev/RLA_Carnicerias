-- Sucursal que atenderá el pedido (selector del paso 1 del formulario).
-- Nullable para no romper pedidos anteriores a esta migración.
alter table public.pedidos
  add column if not exists sucursal text
  check (sucursal in ('hidalgo', 'pino_suarez', 'boulevard'));
