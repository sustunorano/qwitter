# Qwitter 開発者ログインのセットアップ

## 権限の種類

| ロール | 対象 | 権限 |
|---|---|---|
| `owner` | Qwitter代表者1名 | 開発者機能に加え、全投稿の管理、通報確認、全プロフィールの閲覧・更新 |
| `developer` | その他の開発者 | 通常ユーザーと同じ投稿・いいね・返信などの動作確認。全投稿・通報・ユーザー管理は不可 |
| `user` | 一般ユーザー | 通常の利用権限 |

ロールはクライアントから送られた値を信用せず、Edge Functionが認証情報を照合した後、Supabase Authの`app_metadata.qwitter_role`へサーバー側で設定します。

## ログイン画面で入力する開発者ID

開発者ログインは、通常ログインと同じ2つの入力欄を使います。

- 代表者IDの形式：`owner@qwitter.dev`
- 開発者IDの形式：`developer@qwitter.dev`
- パスワード：Supabase Edge Function Secretsに登録した、それぞれ専用の秘密文字列

上記のIDは入力欄を開発者ログインとして扱うための識別子です。パスワードや権限はアプリのコードに含めません。実際の秘密文字列は代表者が作成し、対象者に安全な方法で配布してください。

## 1. Supabase Authの設定

Supabase Dashboardで対象プロジェクトを開き、AuthenticationのProviders / Sign In設定からAnonymous Sign-Insを有効にしてください。

開発者は画面上でアカウント登録をしませんが、投稿者IDとRLSを安全に扱うため、Supabaseの匿名認証で一時的なAuthユーザーを作成します。これはメールアドレスやプロフィールを登録する通常のアカウント作成とは異なります。

通常ユーザーのログインにはEmail Providerも有効にしてください。新規登録画面ではメールOTP認証後にパスワードを設定します。

## 2. DB migrationの適用

Supabase SQL Editorで次の順に実行してください。

1. `supabase/schema.sql`（まだ適用していない場合）
2. `supabase/migrations/20261211_profiles_rls.sql`
3. `supabase/migrations/20261211_developer_roles.sql`

このmigrationでは代表者だけが全プロフィール・全投稿・通報を閲覧／管理できるRLSポリシーを追加します。その他の開発者は全投稿や通報を管理できません。

## 3. Edge Functionの秘密情報を設定

Supabase CLIでログインし、対象プロジェクトにリンクしたうえで、4つの秘密情報を設定します。

```bash
supabase secrets set \
  QWITTER_OWNER_LOGIN_EMAIL="owner@qwitter.dev" \
  QWITTER_OWNER_LOGIN_PASSWORD="代表者だけが知る十分に長いランダムな秘密文字列" \
  QWITTER_DEVELOPER_LOGIN_EMAIL="developer@qwitter.dev" \
  QWITTER_DEVELOPER_LOGIN_PASSWORD="開発者に配布する別の十分に長いランダムな秘密文字列"
```

パスワードはそれぞれ別のランダムな値にしてください。実際の値をソースコード、`.env`、GitHub、チャット、スクリーンショットに書かないでください。代表者用パスワードは代表者本人だけが保管します。

## 4. Edge Functionをデプロイ

```bash
supabase functions deploy developer-login
```

関数はSupabaseの`SUPABASE_URL`、`SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`をサーバー環境から読み込みます。Service Role Keyをアプリの環境変数やクライアントコードに設定してはいけません。

## 5. アプリの環境変数

プロジェクトルートの`.env`に、既存のSupabase公開情報だけを設定します。

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

`EXPO_PUBLIC_`が付く値はアプリ利用者から見えるため、秘密の開発者パスワードやService Role Keyを絶対に追加しないでください。

## 6. ログイン方法

- 一般ユーザー：大学メールアドレスと、登録時に設定したパスワードを入力
- 代表者：`owner@qwitter.dev` と代表者用パスワードを入力
- その他の開発者：`developer@qwitter.dev` と開発者用パスワードを入力

ログイン状態はSupabase Authのセッションとして端末に保存されます。次回起動時はセッションを確認してタブ画面へ遷移します。

## セキュリティ上の注意

- 開発者IDとパスワードはサーバー側でのみ照合します。
- ロールは`user_metadata`ではなく、クライアントから変更できない`app_metadata`に保存します。
- Edge Functionは匿名Authセッションからの呼び出しだけを受け付けます。
- 開発者用の秘密情報は定期的にローテーションしてください。
- 公開前にEdge Functionへレート制限・不正試行監視・必要に応じたCAPTCHAを追加してください。
- 代表者の全権限は強力です。代表者用パスワードは他の開発者と共有しないでください。
- 通報テーブルは追加しますが、通報一覧の管理画面自体は別途実装が必要です。
- ユーザーのAuthアカウント停止・削除を行う管理画面/APIは、この変更には含めていません。Service Role Keyをクライアントに置かず、必要になった時点で専用Edge Functionを追加してください。
