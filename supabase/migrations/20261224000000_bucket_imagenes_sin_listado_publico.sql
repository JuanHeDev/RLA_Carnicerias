-- El bucket es público: las URLs de las imágenes no necesitan política de lectura,
-- y la anterior permitía a cualquiera listar todos los archivos.
drop policy "imagenes: lectura publica" on storage.objects;
create policy "imagenes: admins listan" on storage.objects
  for select to authenticated using (bucket_id = 'imagenes' and public.es_admin());
