# ④ 部活・サークル機能

新歓期だけでなく通年で、部活・サークルが活動内容・イベント予定・活動ブログを発信し、学生が安心して団体を探して参加できる機能です。

- 仕様書：[docs/club_feature_spec.md](../club_feature_spec.md)
- 開発ガイド：[docs/clubs.md](../clubs.md)
- 画面：[`src/app/(tabs)/clubs/`](../../src/app/(tabs)/clubs)
- 部品・ロジック：[`src/features/clubs/`](../../src/features/clubs)

## 実装状況

- [x] Phase 1：DBマイグレーション（`supabase/migrations/`）・シードデータ（`supabase/seed.sql`）・モック認証（`src/lib/auth.ts`）＋ダミーユーザー切替ヘッダー
- [x] Phase 2：サークル一覧（検索・カテゴリ・公認フィルタ）、新規作成、詳細、編集、削除、即時所属／退会、大学公認バッジ申請・運営承認／変更／解除パネル
- [x] Phase 3：団体イベント登録・削除、月間イベントカレンダー（`/clubs/calendar`・日付詳細・カテゴリ／公認／所属団体フィルタ）
- [x] Phase 4：活動ブログ・写真投稿（リサイズ・5MB制限・Supabase Storage対応）、全団体最新ブログ一覧（`/clubs/posts`）、詳細モーダル（写真拡大・いいねトグル）
- [x] Phase 5：スマホ／PCレスポンシブ対応、ローディング・空状態・エラー表示、ドキュメント整備

## 今後の統合タスク（全体認証と合わせるとき）

- [ ] `@s.kyushu-u.ac.jp` メール認証の実装後、`src/lib/auth.ts` を本番セッションへ接続
- [ ] `DevUserSwitcher`（開発用ユーザー切替ヘッダー）を本番ビルドで非表示化
- [ ] Supabase RLS ポリシーを `auth.uid()` ベースの本番用ポリシーへ移行
