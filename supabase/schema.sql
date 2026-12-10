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
create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles (id) on delete cascade,
  body text not null check (char_length(body) <= 280),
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
-- アクセス制限 (RLS)：ログインして本人確認済みの人だけが読める、という例
-- 他のテーブルも同様に設定すること（TODO）
-- ============================================================
alter table posts enable row level security;

create policy "認証済みユーザーは投稿を読める" on posts
  for select to authenticated using (true);

create policy "自分の投稿だけ作成できる" on posts
  for insert to authenticated with check (author_id = auth.uid());

create policy "自分の投稿だけ削除できる" on posts
  for delete to authenticated using (author_id = auth.uid());
