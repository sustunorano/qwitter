-- ============================================================
-- 【開発用】アクセス制限 (RLS)
--
-- ⚠️ 重要：今は「モック認証」なので、DBは誰がログインしているかを知りません。
--    そのため、アプリ(anonキー)からの読み書きを一旦ぜんぶ許可しています。
--    権限チェック（代表だけが編集できる、など）はアプリ側 (src/features/clubs/permissions.ts) で行っています。
--    → このままの状態で一般公開してはいけません。
--
--    本番の認証（大学メール認証）を入れるときは、このファイルのポリシーを削除し、
--    auth.uid() を使った厳密なポリシーに置き換えてください。（docs/clubs.md 参照）
-- ============================================================

alter table profiles enable row level security;
alter table clubs enable row level security;
alter table club_memberships enable row level security;
alter table club_events enable row level security;
alter table club_posts enable row level security;
alter table club_post_likes enable row level security;

-- profiles は読み取りのみ（運営管理者フラグをAPIから書き換えられないようにする）
create policy "dev: profiles read" on profiles
  for select to anon, authenticated using (true);

create policy "dev: clubs all" on clubs
  for all to anon, authenticated using (true) with check (true);
create policy "dev: club_memberships all" on club_memberships
  for all to anon, authenticated using (true) with check (true);
create policy "dev: club_events all" on club_events
  for all to anon, authenticated using (true) with check (true);
create policy "dev: club_posts all" on club_posts
  for all to anon, authenticated using (true) with check (true);
create policy "dev: club_post_likes all" on club_post_likes
  for all to anon, authenticated using (true) with check (true);
