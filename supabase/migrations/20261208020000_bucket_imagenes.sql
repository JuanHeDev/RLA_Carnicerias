-- Bucket público para las imágenes del sitio.
-- Lectura: cualquiera. Subir, actualizar y borrar: solo administradores (es_admin()).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imagenes', 'imagenes', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "imagenes: lectura publica" on storage.objects
  for select to anon, authenticated using (bucket_id = 'imagenes');

create policy "imagenes: admins suben" on storage.objects
  for insert to authenticated with check (bucket_id = 'imagenes' and public.es_admin());
create policy "imagenes: admins actualizan" on storage.objects
  for update to authenticated using (bucket_id = 'imagenes' and public.es_admin()) with check (bucket_id = 'imagenes' and public.es_admin());
create policy "imagenes: admins borran" on storage.objects
  for delete to authenticated using (bucket_id = 'imagenes' and public.es_admin());
