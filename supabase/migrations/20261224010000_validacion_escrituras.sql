-- Validación en la base de lo que envían los formularios públicos (el navegador se puede saltar).
-- NOT VALID: se exige a las filas nuevas sin fallar por registros antiguos.

create or replace function public.productos_validos(p jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when jsonb_typeof(p) <> 'array' then false
    else jsonb_array_length(p) between 1 and 50
      and char_length(p::text) <= 20000
      and not exists (
        select 1 from jsonb_array_elements(p) e
        where not coalesce(
          char_length(e->>'corte') between 1 and 100
          and char_length(e->>'presentacion') between 1 and 100
          and char_length(e->>'cantidad') <= 12
          and e->>'cantidad' ~ '^(\d+(\.\d*)?|\.\d+)([eE]\+?\d+)?$'
          and e->>'cantidad' ~ '[1-9]'
          and e->>'unidad' in ('kg', 'g', 'pza', 'caja'),
          false)
      )
  end;
$$;

alter table public.pedidos
  add constraint pedidos_productos_contenido check (public.productos_validos(productos)) not valid,
  add constraint pedidos_telefono_formato check (telefono ~ '^\+(52|1) \d{10}$') not valid,
  add constraint pedidos_ventana_opciones check (ventana_horaria in ('08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00')) not valid,
  add constraint pedidos_metodo_opciones check (metodo_pago in ('transferencia', 'efectivo', 'tarjeta')) not valid,
  add constraint pedidos_sucursal_obligatoria check (sucursal is not null) not valid,
  add constraint pedidos_textos_no_vacios check (
    btrim(empresa) <> '' and (tipo_entrega <> 'entrega' or coalesce(btrim(direccion), '') <> '')
  ) not valid;

alter table public.encuestas
  add constraint encuestas_sucursal_obligatoria check (sucursal is not null) not valid,
  add constraint encuestas_calidad_opciones check (
    cardinality(q2_quality) <= 5 and q2_quality <@ array[
      'Frescura de la carne', 'Empaque y presentación', 'Variedad de cortes',
      'Atención / Rapidez en el servicio', 'Tiempo de entrega (Si aplica a pedidos en línea)'
    ]
  ) not valid;

alter table public.quejas
  add constraint quejas_sucursal_obligatoria check (sucursal is not null) not valid,
  add constraint quejas_tipo_opciones check (tipo in ('calidad', 'entrega', 'facturacion', 'atencion', 'otro')) not valid,
  add constraint quejas_detalle_no_vacio check (btrim(detalle) <> '') not valid;

-- El visitante no puede falsear la fecha de registro ni pedir para fechas absurdas.
alter policy "anon puede insertar pedidos" on public.pedidos
  with check (created_at = now() and fecha_entrega between current_date - 1 and current_date + 365);
alter policy "anon puede insertar encuestas" on public.encuestas with check (created_at = now());
alter policy "anon puede insertar quejas" on public.quejas with check (created_at = now());
