-- ============================================================
-- 部活・サークル機能：テーブル定義
-- 仕様書：docs/club_feature_spec.md の「6. データベース設計」
--
-- ※ profiles はサークル機能の仕様に合わせた定義です。
--   （supabase/schema.sql の下書きの profiles とは別物。両方を同じDBで実行しないこと）
--   本番ログイン（@s.kyushu-u.ac.jp のメール認証）ができたら、
--   profiles.id を auth.users(id) と紐づける。
-- ============================================================

-- 1. ユーザープロフィール（SNS本体と共通想定）
create table profiles (
  id uuid primary key,
  name text not null,
  email text unique not null,
  faculty text,
  grade text,
  avatar_url text,
  is_system_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. 部活・サークル本体
create table clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 50),
  category text not null check (category in ('sports', 'culture', 'academic', 'volunteer', 'other')),
  summary text not null check (char_length(btrim(summary)) between 1 and 100),
  description text check (char_length(description) <= 1000),
  schedule text,
  location text,
  cover_image_url text,
  theme_color text check (theme_color ~ '^#[0-9A-Fa-f]{6}$'), -- 仕様書の「カバー画像またはテーマカラー」用に追加
  official_status text not null default 'none'
    check (official_status in ('none', 'official_club', 'official_circle')),
  verification_request_type text
    check (verification_request_type in ('official_club', 'official_circle')),
  verification_request_status text not null default 'none'
    check (verification_request_status in ('none', 'pending', 'approved', 'rejected')),
  created_by uuid not null references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. サークル所属関係（同じ人が同じ団体に2回所属できない）
create table club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  unique (club_id, user_id)
);

-- 4. イベント予定
create table club_events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 100),
  event_date date not null,
  start_time time,
  end_time time,
  location text,
  event_type text not null default 'other'
    check (event_type in ('welcome', 'practice', 'match', 'social', 'other')),
  description text check (char_length(description) <= 1000),
  created_by uuid not null references profiles (id),
  created_at timestamptz not null default now(),
  check (start_time is null or end_time is null or end_time >= start_time)
);

-- 5. 活動ブログ記事
create table club_posts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs (id) on delete cascade,
  author_id uuid not null references profiles (id),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  activity_date date,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. ブログ記事へのいいね
create table club_post_likes (
  post_id uuid not null references club_posts (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 検索・一覧を速くするための索引
create index club_memberships_user_id_idx on club_memberships (user_id);
create index club_events_club_id_idx on club_events (club_id);
create index club_events_event_date_idx on club_events (event_date);
create index club_posts_club_id_idx on club_posts (club_id);
create index club_posts_created_at_idx on club_posts (created_at desc);

-- updated_at を更新のたびに自動で書き換える
create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger clubs_set_updated_at before update on clubs
  for each row execute function set_updated_at();
create trigger club_posts_set_updated_at before update on club_posts
  for each row execute function set_updated_at();

-- 団体を作ったら、作成者を自動で代表(admin)として所属させる（仕様 4-1）
create function add_creator_as_club_admin() returns trigger
language plpgsql as $$
begin
  insert into club_memberships (club_id, user_id, role)
  values (new.id, new.created_by, 'admin');
  return new;
end;
$$;

create trigger clubs_add_creator_as_admin after insert on clubs
  for each row execute function add_creator_as_club_admin();
