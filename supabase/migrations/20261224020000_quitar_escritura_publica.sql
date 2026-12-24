-- Los formularios se guardan solo mediante la función enviar-formulario (verifica Turnstile).
drop policy "anon puede insertar pedidos" on public.pedidos;
drop policy "anon puede insertar encuestas" on public.encuestas;
drop policy "anon puede insertar quejas" on public.quejas;
