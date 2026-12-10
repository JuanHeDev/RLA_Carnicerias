-- Formularios públicos de RLA Carnicerías.
-- El cliente (anon) solo puede INSERTAR. No puede leer, actualizar ni borrar:
-- para ver los datos se usa el dashboard de Supabase o la service role.

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  empresa text not null check (char_length(empresa) between 1 and 200),
  telefono text not null check (char_length(telefono) between 1 and 30),
  tipo_entrega text not null check (tipo_entrega in ('entrega', 'recoleccion')),
  direccion text check (char_length(direccion) <= 300),
  productos jsonb not null check (jsonb_typeof(productos) = 'array'),
  fecha_entrega date not null,
  ventana_horaria text not null check (char_length(ventana_horaria) <= 50),
  metodo_pago text not null check (char_length(metodo_pago) <= 50),
  observaciones text check (char_length(observaciones) <= 1000)
);

create table if not exists public.encuestas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  q1_rating smallint not null check (q1_rating between 1 and 4),
  q2_quality text[] not null default '{}',
  q3_nps smallint not null check (q3_nps between 1 and 5),
  q4_improvement text check (char_length(q4_improvement) <= 1000),
  q5_contact text check (char_length(q5_contact) <= 200)
);

create table if not exists public.quejas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tipo text not null check (char_length(tipo) between 1 and 100),
  pedido_id text check (char_length(pedido_id) <= 50),
  detalle text not null check (char_length(detalle) between 1 and 2000)
);

alter table public.pedidos enable row level security;
alter table public.encuestas enable row level security;
alter table public.quejas enable row level security;

create policy "anon puede insertar pedidos"
  on public.pedidos for insert to anon with check (true);

create policy "anon puede insertar encuestas"
  on public.encuestas for insert to anon with check (true);

create policy "anon puede insertar quejas"
  on public.quejas for insert to anon with check (true);
