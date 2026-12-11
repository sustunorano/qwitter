# 部活・サークル機能 開発ガイド

仕様書（[docs/club_feature_spec.md](club_feature_spec.md)）に基づいて実装された「部活・サークル機能」の構成と使い方のまとめです。

## 画面一覧（URLルート）

| パス | ファイル | 内容 |
|------|----------|------|
| `/clubs` | [`src/app/(tabs)/clubs/index.tsx`](../src/app/(tabs)/clubs/index.tsx) | 団体一覧・キーワード検索・カテゴリ／公認フィルタ・運営審査待ち案内 |
| `/clubs/new` | [`src/app/(tabs)/clubs/new.tsx`](../src/app/(tabs)/clubs/new.tsx) | 新規サークル作成（作成者は自動で `admin` 登録） |
| `/clubs/[id]` | [`src/app/(tabs)/clubs/[id]/index.tsx`](../src/app/(tabs)/clubs/[id]/index.tsx) | 団体詳細（所属／退会・公認申請／審査・概要／イベント／ブログの3タブ） |
| `/clubs/[id]/edit` | [`src/app/(tabs)/clubs/[id]/edit.tsx`](../src/app/(tabs)/clubs/[id]/edit.tsx) | 団体基本情報の編集（代表・運営管理者のみ） |
| `/clubs/calendar` | [`src/app/(tabs)/clubs/calendar.tsx`](../src/app/(tabs)/clubs/calendar.tsx) | 全団体の月間イベントカレンダー（色分け・日付詳細・絞り込み） |
| `/clubs/posts` | [`src/app/(tabs)/clubs/posts.tsx`](../src/app/(tabs)/clubs/posts.tsx) | 全団体の最新活動ブログ一覧（詳細モーダル・写真拡大・いいね） |

## ファイル構成（`src/features/clubs/`）

| ファイル | 役割 |
|----------|------|
| `types.ts` | 団体・メンバー・イベント・ブログの型定義と表示ラベル・カテゴリ色 |
| `permissions.ts` | 仕様書「5. 権限マトリクス」の判定関数（画面とAPIの双方で使用） |
| `validation.ts` | Zod による入力チェック（団体・イベント・ブログの文字数／形式） |
| `filters.ts` | 団体一覧のキーワード・カテゴリ・公認フィルタ |
| `calendar.ts` | 月間カレンダーのグリッド生成・月移動・イベント絞り込み |
| `images.ts` | 写真選択（`expo-image-picker`）・リサイズ・5MB／形式チェック・Storageアップロード |
| `api.ts` | 画面から呼ぶ統一API窓口（`.env` 有無で Supabase とローカルモックを自動切替） |
| `clubsApi.ts` / `eventsApi.ts` / `blogApi.ts` | Supabase（PostgreSQL）へのクエリ実装 |
| `mockBackend.ts` / `seedData.ts` | `.env` 未設定時でも即座に全機能を試せるローカルモック実装 |
| `components/` | カード・フォーム・公認パネル・月間カレンダー・ブログ詳細モーダルなどのUI部品 |

## 本番認証（`@s.kyushu-u.ac.jp`）への移行手順

1. **認証窓口の差し替え**：[`src/lib/auth.ts`](../src/lib/auth.ts) の `getCurrentUser()` / `useCurrentUser()` を、Supabase Auth のセッション＋`profiles` テーブル参照に差し替えます（各画面や `features/clubs/` 側のコード変更は不要です）。
2. **開発用ヘッダーの削除**：[`src/app/(tabs)/clubs/_layout.tsx`](../src/app/(tabs)/clubs/_layout.tsx) の `headerRight: () => <DevUserSwitcher />` を外します。
3. **RLSポリシーの本番化**：[`supabase/migrations/20260101000100_clubs_dev_policies.sql`](../supabase/migrations/20260101000100_clubs_dev_policies.sql) の開発用ポリシーを削除し、`auth.uid()` と `club_memberships` / `profiles.is_system_admin` を検証するポリシーへ置き換えます。
