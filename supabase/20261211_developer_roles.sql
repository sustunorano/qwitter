-- Qwitterの開発者権限・通報管理用テーブルとRLSポリシー。
-- 実行前に schema.sql と 20261211_profiles_rls.sql を適用してください。
-- qwitter_role は Edge Function の service_role のみが auth.users.app_metadata に設定します。

-- 代表者は全プロフィールを確認・更新できます。
drop policy if exists "代表者は全プロフィールを閲覧" on public.profiles;
create policy "代表者は全プロフィールを閲覧"
on public.profiles
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

drop policy if exists "代表者は全プロフィールを更新" on public.profiles;
create policy "代表者は全プロフィールを更新"
on public.profiles
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner')
with check ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

-- 代表者だけが全投稿を管理できます。developerは通常ユーザーと同じく自分の投稿だけ削除できます。
drop policy if exists "代表者は全投稿を削除" on public.posts;
create policy "代表者は全投稿を削除"
on public.posts
for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

drop policy if exists "代表者は投稿を更新" on public.posts;
create policy "代表者は投稿を更新"
on public.posts
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner')
with check ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

-- 通報データ。投稿通報の保存・確認はサーバー側の権限で制御します。
create table if not exists public.post_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.post_reports enable row level security;

drop policy if exists "ユーザーは自分の通報を作成" on public.post_reports;
create policy "ユーザーは自分の通報を作成"
on public.post_reports
for insert
to authenticated
with check (reporter_id = auth.uid());

drop policy if exists "代表者は通報を閲覧" on public.post_reports;
create policy "代表者は通報を閲覧"
on public.post_reports
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

drop policy if exists "代表者は通報を更新" on public.post_reports;
create policy "代表者は通報を更新"
on public.post_reports
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner')
with check ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');

drop policy if exists "代表者は通報を削除" on public.post_reports;
create policy "代表者は通報を削除"
on public.post_reports
for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'qwitter_role') = 'owner');
