-- =============================================================================
-- Sahihi Homes — 0006: Storage buckets & policies
-- Path conventions:
--   listing-media/<listing_id>/<uuid>.<ext>          (public CDN)
--   listing-documents/<listing_id>/<uuid>.<ext>      (private — signed URLs only)
--   identity-documents/<user_id>/<uuid>.<ext>        (private — KYC)
--   branding/<organization_id>/<file>                (public — agency logos)
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-media', 'listing-media', true, 524288000,  -- 500 MB (drone video)
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/quicktime', 'video/webm']),
  ('listing-documents', 'listing-documents', false, 20971520,  -- 20 MB
     array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('identity-documents', 'identity-documents', false, 10485760,
     array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('branding', 'branding', true, 2097152,
     array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- listing-media ------------------------------------------------------------------
create policy "listing-media: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'listing-media');

create policy "listing-media: managers upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'listing-media'
    and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1]))
  );

create policy "listing-media: managers update" on storage.objects
  for update to authenticated
  using (bucket_id = 'listing-media' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-media: managers delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-media' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

-- listing-documents (private) ------------------------------------------------------
create policy "listing-documents: managers read" on storage.objects
  for select to authenticated
  using (bucket_id = 'listing-documents' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-documents: managers upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-documents' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-documents: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-documents' and (select public.is_admin()));

-- identity-documents (private) -------------------------------------------------------
create policy "identity-documents: owner or staff read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'identity-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );

create policy "identity-documents: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'identity-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- branding ----------------------------------------------------------------------------
create policy "branding: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'branding');

create policy "branding: org managers write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'branding' and public.is_org_member(public.try_uuid((storage.foldername(name))[1]), 'manager'));

create policy "branding: org managers update" on storage.objects
  for update to authenticated
  using (bucket_id = 'branding' and public.is_org_member(public.try_uuid((storage.foldername(name))[1]), 'manager'));
