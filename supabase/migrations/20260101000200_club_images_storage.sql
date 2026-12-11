-- ============================================================
-- 画像アップロード用の保存場所（Supabase Storage）
-- 団体のカバー画像・ブログ記事の写真を入れる公開バケット。
-- 5MBまで・JPG/PNG/WebPのみ。（開発用：誰でもアップロード可。本番では認証必須に変更する）
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'club-images',
  'club-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "dev: club-images read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'club-images');

create policy "dev: club-images upload" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'club-images');
