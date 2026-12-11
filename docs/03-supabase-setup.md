# 03. Supabase のセットアップ（バックエンド担当向け）

Supabase は「データベース」「ログイン」「画像保存」を提供してくれるサービスです。無料枠で始められます。
**匿名投稿機能（①）は Supabase に接続済み**です（`.env` を設定した場合）。`.env` が無いときは、投稿が自分のスマホの中だけに保存される「お試しモード」で動きます。接続するのは、チームで1人（または少人数）の担当者から始めましょう。

## 手順

1. https://supabase.com でアカウント作成 → **New project** を作成（プロジェクトは**チームで1つ**）。
2. Project Settings → **API** から次の2つを控える。
   - Project URL
   - `anon` `public` key
3. このリポジトリで `.env` を作る。

   ```bash
   cp .env.example .env
   ```

   `.env` を開いて、2で控えた値を書く。
   （`.env` は Git に上がりません。**他のメンバーには Slack/LINE の DM など、公開されない方法で共有**してください）
4. Supabase の **Authentication → Sign In / Providers**（または Settings）で **「Allow anonymous sign-ins」を ON** にする。
   （ログイン画面を作る前は、アプリを開くと自動で「匿名ユーザー」が作られ、その人として投稿します）
5. Supabase の **SQL Editor** で、[`supabase/schema.sql`](../supabase/schema.sql) の中身を実行する（テーブルの下書きが作られます）。
6. アプリを再起動（`npm start`）。

## コードからの使い方

```ts
import { supabase } from '@/lib/supabase';

const { data, error } = await supabase.from('posts').select('*');
```

接続設定は [`src/lib/supabase.ts`](../src/lib/supabase.ts) にあります。
匿名ログインは [`src/lib/auth.ts`](../src/lib/auth.ts)、投稿の保存処理は [`src/features/posts/`](../src/features/posts) の `remoteBackend.ts` が例になります。

## 動作確認

1. 2台の端末（またはスマホとブラウザ）で `npm start` したアプリを開く
2. 片方で投稿 → もう片方で画面を下に引っ張って更新 → 投稿が見えれば成功

## 注意

- `service_role` キーは**絶対に**アプリ（や GitHub）に入れない。使うのは `anon` キーだけ。
- テーブルのアクセス制限（RLS = Row Level Security）を必ず設定する。`schema.sql` に下書きがあります。
- **九大生限定**にするためのログイン方式（大学メール認証・学生証確認など）は未決定です。
  [docs/features/circles.md](features/circles.md) の「本人確認」を参照して、チームで決めましょう。
