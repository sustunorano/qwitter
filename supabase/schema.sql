-- ============================================================
-- データベース設計の「下書き」です。
-- 実際に使う前に、チームで内容を確認・修正してください。
-- 実行場所：Supabase ダッシュボード → SQL Editor
-- ============================================================

-- ユーザー情報（ログイン情報は Supabase が auth.users で管理。ここは公開プロフィール）
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text,
  faculty text,                       -- 学部
  grade int,                          -- 学年
  is_verified boolean not null default false,  -- 九大生確認済みか
  created_at timestamptz not null default now()
);

-- ① 匿名投稿
-- ログイン機能ができるまでは「匿名ログイン」のユーザー(auth.users)を投稿者として扱う。
-- 本物のログインに移行するときも auth.users のIDは変わらないので、そのまま使える。
create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  category text not null default '雑談',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table post_likes (
  post_id uuid not null references posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);

create table post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  created_at timestamptz not null default now()
);

-- ② 物々交換
create table trade_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  wanted text,
  status text not null default 'open' check (status in ('open', 'negotiating', 'done')),
  created_at timestamptz not null default now()
);

-- ③ コミュニティ
create table communities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  description text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table community_members (
  community_id uuid references communities (id) on delete cascade,
  user_id uuid references profiles (id) on delete cascade,
  primary key (community_id, user_id)
);

create table community_messages (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities (id) on delete cascade,
  sender_id uuid not null references profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- ④ サークル
create table circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text,
  created_at timestamptz not null default now()
);

create table circle_events (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references circles (id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  place text
);

-- ⑤ お出かけ募集
create table gatherings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  type text not null,
  starts_at timestamptz,
  place text,
  capacity int not null check (capacity > 0),
  created_at timestamptz not null default now()
);

create table gathering_members (
  gathering_id uuid references gatherings (id) on delete cascade,
  user_id uuid references profiles (id) on delete cascade,
  primary key (gathering_id, user_id)
);

-- ============================================================
-- アクセス制限 (RLS)
-- 「ログイン（匿名ログイン含む）済みの人」だけが読み書きでき、
-- 書き換え・削除は自分のデータだけ、というルール。
-- 他のテーブルも同様に設定すること（TODO）
-- ============================================================
alter table posts enable row level security;
alter table post_likes enable row level security;
alter table post_replies enable row level security;

create policy "投稿は誰でも読める" on posts
  for select to authenticated using (true);
create policy "自分の名前で投稿できる" on posts
  for insert to authenticated with check (author_id = auth.uid());
create policy "自分の投稿だけ削除できる" on posts
  for delete to authenticated using (author_id = auth.uid());

create policy "いいねは誰でも読める" on post_likes
  for select to authenticated using (true);
create policy "自分のいいねだけ付けられる" on post_likes
  for insert to authenticated with check (user_id = auth.uid());
create policy "自分のいいねだけ外せる" on post_likes
  for delete to authenticated using (user_id = auth.uid());

create policy "返信は誰でも読める" on post_replies
  for select to authenticated using (true);
create policy "自分の名前で返信できる" on post_replies
  for insert to authenticated with check (author_id = auth.uid());
create policy "自分の返信だけ削除できる" on post_replies
  for delete to authenticated using (author_id = auth.uid());
