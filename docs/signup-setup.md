# アカウント作成画面のセットアップ

## 追加された画面

- 画面URL: `/signup`
- ファイル: `src/app/signup.tsx`
- ステップ1: `@s.kyushu-u.ac.jp` のメール認証
- ステップ2: アイコン・アカウント名・パスワード・学年・学部・性別・利用規約同意

## Supabase接続

既存の `src/lib/supabase.ts` が読み込む次の環境変数を設定してください。

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Supabase Auth の Email Provider を有効にし、メールテンプレートが6桁のOTPコードを送信する設定になっていることを確認してください。画面では `signInWithOtp` と `verifyOtp`（`type: 'email'`）を使用します。認証後にログイン用パスワード（8〜72文字）を設定し、Supabase Authのユーザーへ保存します。

## 現行DBスキーマとの対応

現行 `supabase/schema.sql` の `profiles` テーブルに合わせ、次の値をupsertします。

- `id`: 認証済みSupabaseユーザーID
- `nickname`: アカウント名
- `faculty`: 学部（未回答はNULL）
- `grade`: 1〜4年は1〜4、修士は5、博士は6、その他はNULL
- `is_verified`: true

アイコンID・学年の表示ラベル・性別・利用規約同意日時は `auth.users` の `user_metadata` に保存します。性別は公開プロフィールテーブルには保存しません。

`profiles` のRLSを有効にして本人の行だけを読み書きできるようにするSQLを `supabase/migrations/20261211_profiles_rls.sql` に追加しています。`profiles` テーブルを作成した後、このSQLもSupabase SQL Editorで実行してください。テーブル自体が未作成の場合は、先に `supabase/schema.sql` を適用してください。

## Supabase未設定時

環境変数がない場合は開発用モックで動作します。

- テスト認証コード: `123456`
- プロフィール: AsyncStorageに保存

これは画面確認専用です。本番利用では必ずSupabaseを設定し、モック認証を利用しないでください。

## ルート

Expo Routerのファイルベースルーティングにより、`src/app/signup.tsx` は `/signup` になります。既存のタブ画面や `src/app/(tabs)/index.tsx` は変更していません。


## ログイン画面

- 画面URL: `/login`
- 一般ユーザーは大学メールアドレスと登録時に設定したパスワードでログインします。
- 開発者ログインの設定は `docs/developer-login-setup.md` を参照してください。
- `/` は保存済みのSupabaseセッションを確認し、ログイン画面・登録画面・タブ画面へ振り分けます。
