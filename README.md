# Qwitter（仮）｜九大生の、九大生による、つながりを生み出すSNS

九州大学の学生向け交流アプリです。学年・学部・サークルの垣根を越えて、自然につながるきっかけをつくります。
（アプリ名は仮です。決まったら `app.json` の `name` を変更します）


## 主な機能

| # | 機能 | 概要 | 画面ファイル | 仕様メモ |
|---|------|------|--------------|----------|
| ① | 匿名投稿 | 日常・悩み・質問を匿名で投稿 | [`src/app/(tabs)/index.tsx`](src/app/(tabs)/index.tsx) | [posts.md](docs/features/posts.md) |
| ② | 匿名物々交換 | 教科書や日用品を交換（お金は使わない） | [`trade.tsx`](src/app/(tabs)/trade.tsx) | [trade.md](docs/features/trade.md) |
| ③ | コミュニティ | 共通点でグループを作成、グループチャット | [`community.tsx`](src/app/(tabs)/community.tsx) | [community.md](docs/features/community.md) |
| ④ | 部活・サークル | 団体一覧・作成・所属・公認バッジ・イベントカレンダー・活動ブログ | [`src/app/(tabs)/clubs/`](src/app/(tabs)/clubs) | [clubs.md](docs/clubs.md) / [club_feature_spec.md](docs/club_feature_spec.md) |
| ⑤ | お出かけ・メンバー募集 | ごはん・旅行・スポーツの仲間募集 | [`events.tsx`](src/app/(tabs)/events.tsx) | [events.md](docs/features/events.md) |

## 使っている技術

| 役割 | 技術 | ひとこと説明 |
|------|------|--------------|
| アプリ本体 | [Expo](https://expo.dev) (React Native) | iPhone / Android / Web を1つのコードで作れる |
| 言語 | TypeScript | JavaScript に「型」を足したもの。間違いに早く気づける |
| 画面遷移 | Expo Router | `src/app/` にファイルを置くと、それが1つの画面になる |
| バリデーション | [Zod](https://zod.dev) | 入力フォームの文字数・必須チェックを安全に行う |
| バックエンド | [Supabase](https://supabase.com) | PostgreSQL データベース・認証・画像ストレージ |

## セットアップ手順

### 1. 基本の起動（まずはここから！ `.env` なしでもすぐ動きます）

```bash
git clone https://github.com/sustunorano/qwitter.git
cd qwitter
npm install
npm start
```

- スマホで確認：表示された QR コードを **Expo Go** アプリで読み取ります。
- PCブラウザで確認：起動後に `w` キーを押すか、`npm run web` を実行します。
- `.env` が未設定の場合は、**初期シードデータ入りのローカルモック（端末内保存）**として自動的に動作するため、すぐに全画面を触って確認できます。

### 2. Supabase（PostgreSQL + Storage）に接続して動かす場合

クラウド上の Supabase プロジェクト、またはローカルの Supabase CLI（Docker）に接続できます。

#### A. Supabase クラウドを使う場合
1. [Supabase](https://supabase.com) でプロジェクトを作成します。
2. `.env.example` を `.env` にコピーし、Project URL と `anon` public key を記入します。
   ```bash
   cp .env.example .env
   ```
3. Supabase の **SQL Editor** で以下の順に実行します：
   - [`supabase/migrations/20260101000000_clubs_schema.sql`](supabase/migrations/20260101000000_clubs_schema.sql)（テーブル作成）
   - [`supabase/migrations/20260101000100_clubs_dev_policies.sql`](supabase/migrations/20260101000100_clubs_dev_policies.sql)（開発用RLS）
   - [`supabase/migrations/20260101000200_club_images_storage.sql`](supabase/migrations/20260101000200_club_images_storage.sql)（画像バケット `club-images`）
   - [`supabase/seed.sql`](supabase/seed.sql)（初期シードデータ投入）
4. `npm start` を再起動すると Supabase に接続されます。

#### B. ローカルで Supabase CLI（Docker）を使う場合
```bash
npx supabase start
cp .env.example .env
# 表示された Project URL (http://127.0.0.1:54321) と Publishable key を .env に記入
npm start
```
マイグレーションと `supabase/seed.sql` は `npx supabase start` / `npx supabase db reset` 時に自動適用されます。

## ダミーユーザーの使い方（部活・サークル機能）

本番では九大メールアドレス（`@s.kyushu-u.ac.jp`）による認証と統合予定ですが、現在は開発・検証用に [`src/lib/auth.ts`](src/lib/auth.ts) で認証を抽象化しています。

**「サークル」タブの各画面右上にある人物アイコンのボタン**をタップすると、以下の **5つのロール** を1クリックで切り替えられます：

| ロール | ユーザー名 | 初期の所属状態 | 確認できる主な操作 |
|--------|------------|----------------|--------------------|
| **1. 学生A（山田）** | 山田 太郎 | 「九大軽音楽部」の**代表** | 団体情報の編集・削除、イベント登録、活動ブログ投稿（代表のため退会不可） |
| **2. 学生B（佐藤）** | 佐藤 花子 | 「HAND」の**代表**（公認申請中）／「九大軽音楽部」の**一般メンバー** | 一般メンバーとしての退会・イベント登録・ブログ投稿、代表団体の管理 |
| **3. 学生C（鈴木）** | 鈴木 次郎 | **未所属** | 新規サークル作成（`/clubs/new`）、「このサークルに所属する」での即時参加、ブログへのいいね |
| **4. 運営管理者** | 運営 管理者 | `isSystemAdmin: true` | **公認申請の承認（バッジ付与）・却下・公認種別の変更・公認解除**、全団体の管理 |
| **5. 未ログイン（ゲスト）** | — | 未ログイン | 一覧・詳細・カレンダー（`/clubs/calendar`）・最新ブログ（`/clubs/posts`）の閲覧のみ |

詳しい設計や本番認証への移行手順は [docs/clubs.md](docs/clubs.md) を参照してください。

## 開発コマンド一覧

```bash
npm start           # 開発サーバー起動
npm run web         # Webブラウザで起動
npm run typecheck   # TypeScript の型チェック
npm run lint        # ESLint チェック
npm test            # 単体テスト（Vitest）実行
```

## まず読む順番（初めての人へ）

1. [docs/01-setup.md](docs/01-setup.md) … パソコンの準備と、アプリを動かすまで
2. [docs/02-git-github-guide.md](docs/02-git-github-guide.md) … Git / GitHub の使い方（**チーム開発のルール**）
3. [docs/04-project-structure.md](docs/04-project-structure.md) … どのフォルダに何があるか
4. [docs/05-how-to-add-feature.md](docs/05-how-to-add-feature.md) … 機能の作り方（具体例つき）
5. [docs/03-supabase-setup.md](docs/03-supabase-setup.md) … データベース担当の人向け
6. [docs/clubs.md](docs/clubs.md) … 部活・サークル機能の構成と開発ガイド

## チームで守るルール（3行まとめ）

1. `main` ブランチには**直接プッシュしない**。必ず自分のブランチを作って Pull Request を出す。
2. 1つの Issue（作業メモ）につき 1つのブランチ・1つの Pull Request。
3. わからないことは1人で悩まず、すぐ質問する。
