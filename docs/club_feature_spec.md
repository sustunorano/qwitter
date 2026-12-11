# 大学内SNS「部活・サークル機能」実装指示書

## 1. プロジェクト概要
大学内SNS（九州大学向け）の「部活・サークル機能」モジュールを実装する。
将来的に他機能（全体タイムライン・ユーザープロフィール・`@s.kyushu-u.ac.jp` 限定のメール認証）と統合する前提のため、**認証まわりを疎結合に抽象化し、モック認証で動作検証できる設計**にする。

## 2. 技術スタック方針
- **重要：最初にリポジトリ内の既存ファイルを確認すること。**
  - すでにフレームワークやDB設定が存在する場合は、既存の技術スタック・ディレクトリ構成・デザインシステムに準拠する。
  - 新規立ち上げ（空または未決定）の場合は、以下の推奨スタックで構築する：
    - Frontend / Fullstack: **Next.js (App Router) + TypeScript + Tailwind CSS**
    - Icons: **lucide-react**
    - Backend / DB / Storage: **Supabase (PostgreSQL + Supabase Storage)** ※ローカル開発時はモックまたはSupabaseプロジェクトへ接続
    - Validation: **Zod**

## 3. 認証の扱い（仮実装ルール）
本番では大学メールアドレス（`@s.kyushu-u.ac.jp`）を用いた認証へ差し替える。
現段階では認証処理を直接画面に書かず、`lib/auth.ts` に以下のインターフェースで抽象化すること。
- `getCurrentUser()`: 現在ログイン中のユーザー情報（`id`, `name`, `email`, `faculty`, `grade`, `isSystemAdmin`）を返す。
- 開発用ヘッダーに**ダミーユーザー切替UI**を実装し、以下のロールを1クリックで切り替えられるようにする：
  1. 一般学生A（ある団体の代表）
  2. 一般学生B（別団体の代表・他団体の一般メンバー）
  3. 一般学生C（未所属ユーザー）
  4. 運営管理者（`isSystemAdmin: true`：公認バッジの審査・付与権限あり）
  5. 未ログイン（ゲスト）

## 4. 機能要件

### 4-1. サークルページ作成・閲覧・編集・削除
- **一覧画面 (`/clubs`)**
  - 全団体をカード形式で表示（団体名、公認バッジ、カテゴリ、ひとこと紹介、活動場所、所属人数、自分の所属状態バッジ）。
  - フィルタ機能：キーワード検索（団体名・紹介文・場所）、カテゴリ絞り込み（運動系／文化系／学術・研究／ボランティア／その他）、公認ステータス絞り込み（すべて／大学公認のみ）。
- **新規作成画面 (`/clubs/new`)**
  - 入力項目：団体名（必須・50文字以内）、カテゴリ（必須）、ひとこと紹介（必須・100文字以内）、詳細説明（任意・1,000文字以内）、活動日時（任意）、活動場所（任意）、カバー画像またはテーマカラー（任意）。
  - 作成と同時に、作成者を `role = 'admin'` として `club_memberships` に自動登録する。
- **詳細画面 (`/clubs/[id]`)**
  - ヘッダーに団体基本情報・公認バッジ・所属/退会ボタンを表示。
  - タブ切り替えで以下を表示：
    1. **概要・メンバー**：詳細説明、活動日時・場所、所属メンバー一覧（代表バッジ付き）。
    2. **イベント・カレンダー**：その団体が企画したイベント一覧と月間カレンダー。
    3. **活動ブログ**：その団体の写真付き活動記事一覧。
  - 団体代表（`admin`）のみ「基本情報の編集」「団体削除」「公認申請」が可能。

### 4-2. サークル所属（参加・退会）機能
- 初期仕様は**即時参加（承認なし）**とする。
- 未所属ログインユーザー：「このサークルに所属する」ボタン → `role = 'member'` で登録。
- 所属済み一般メンバー：「所属中（退会する）」ボタン → 確認ダイアログ後に退会。
- 団体代表（`admin`）：退会不可とし、誤操作防止のため「代表（退会不可・削除のみ）」と明示する。
- 同一ユーザーの重複所属をDB制約とアプリ側双方で禁止する。

### 4-3. 大学公認バッジ機能
- 各団体に公認ステータス（`official_status`）を持たせる：
  - `none`：未公認（任意団体）
  - `official_club`：大学公認部活（青系バッジ＋認証アイコン）
  - `official_circle`：大学公認サークル（緑系バッジ＋認証アイコン）
- 申請・承認フロー：
  - 団体代表が詳細画面から「公認申請（公認部活／公認サークルの種別を選択）」を送信できる（`verification_request_status = 'pending'`）。
  - 運営管理者（`isSystemAdmin = true`）のみアクセスできる審査UI（団体詳細内パネルまたは `/admin/clubs`）で「承認（バッジ付与）」「却下」「公認解除」を実行できる。

### 4-4. イベントカレンダー機能
- **団体イベント登録**：所属メンバー（`admin` または `member`）が団体詳細のイベントタブから新規イベントを作成・削除できる。
  - 項目：タイトル（必須）、開催日（必須）、開始〜終了時刻（任意）、場所（任意）、種別（新歓・体験会／練習・通常活動／試合・発表会／交流会・その他）、詳細説明（任意）。
- **全体イベントカレンダー (`/clubs/calendar`)**
  - 月間カレンダーグリッド（前月・翌月・今月移動）に全団体のイベントを色分け表示。
  - 日付クリックでその日のイベント詳細リストを表示し、各団体ページへ遷移可能。
  - 絞り込み：カテゴリ別、公認団体のみ、「自分の所属団体のイベントのみ」切替。

### 4-5. 活動ブログ・写真投稿機能
- **記事投稿**：所属メンバー（`admin` または `member`）が団体詳細のブログタブから記事を投稿・削除できる。
  - 項目：タイトル（必須・80文字以内）、本文（必須・2,000文字以内）、活動日（任意）、写真1枚（任意・JPG/PNG/WebP、アップロード前にフロント側でリサイズまたは上限5MB制限）。
- **閲覧・リアクション**
  - 団体詳細ページの「活動ブログ」タブでその団体の記事を新着順に表示。
  - 全団体の新着記事をまとめて見られる **最新ブログ一覧 (`/clubs/posts`)** を用意する。
  - 記事クリックで詳細モーダル（または詳細ページ `/clubs/[id]/posts/[postId]`）を開き、写真の拡大表示と「いいね」トグルができる。

## 5. 権限マトリクス

| 操作 | 未ログイン | ログイン(未所属) | 所属メンバー | 団体代表 | 運営管理者 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 一覧・詳細・カレンダー・ブログ閲覧 | ○ | ○ | ○ | ○ | ○ |
| 新規サークル作成 | × | ○ | ○ | ○ | ○ |
| サークル所属／退会 | × | ○(所属) | ○(退会) | ×(削除のみ) | ○ |
| 団体情報の編集・削除・公認申請 | × | × | × | ○ | ○ |
| イベント登録・ブログ投稿 | × | × | ○ | ○ | ○ |
| ブログへのいいね | × | ○ | ○ | ○ | ○ |
| 大学公認バッジの承認・変更・解除 | × | × | × | × | ○ |

## 6. データベース設計（PostgreSQL / Supabase 基準）

```sql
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
  name text not null,
  category text not null, -- 'sports' | 'culture' | 'academic' | 'volunteer' | 'other'
  summary text not null,
  description text,
  schedule text,
  location text,
  cover_image_url text,
  official_status text not null default 'none', -- 'none' | 'official_club' | 'official_circle'
  verification_request_type text, -- 'official_club' | 'official_circle' | null
  verification_request_status text not null default 'none', -- 'none' | 'pending' | 'approved' | 'rejected'
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. サークル所属関係
create table club_memberships (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member', -- 'admin' | 'member'
  joined_at timestamptz not null default now(),
  unique (club_id, user_id)
);

-- 4. イベント予定
create table club_events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  title text not null,
  event_date date not null,
  start_time time,
  end_time time,
  location text,
  event_type text not null default 'other', -- 'welcome' | 'practice' | 'match' | 'social' | 'other'
  description text,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

-- 5. 活動ブログ記事
create table club_posts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references clubs(id) on delete cascade,
  author_id uuid not null references profiles(id),
  title text not null,
  body text not null,
  activity_date date,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. ブログ記事へのいいね
create table club_post_likes (
  post_id uuid not null references club_posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);