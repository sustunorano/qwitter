# 04. フォルダ構成

迷ったらこのページを見てください。

```
qwitter/
├── README.md              ← プロジェクトの入り口
├── package.json           ← 使っている部品(ライブラリ)の一覧・コマンド
├── app.json               ← アプリ名・アイコンなどの設定
├── .env.example           ← 接続情報のひな形（コピーして .env を作る）
│
├── src/                   ← ★ アプリのコードは全部ここ
│   ├── app/               ← 【画面】ファイル1つ = 画面1つ
│   │   ├── _layout.tsx        アプリ全体の入口
│   │   └── (tabs)/            下のタブに並ぶ画面たち
│   │       ├── _layout.tsx        タブバーの設定
│   │       ├── index.tsx          ① 匿名投稿
│   │       ├── trade.tsx          ② 匿名物々交換
│   │       ├── community.tsx      ③ コミュニティ
│   │       ├── clubs/             ④ 部活・サークル（一覧・作成・詳細・カレンダー・ブログ）
│   │       └── events.tsx         ⑤ お出かけ・メンバー募集
│   │
│   ├── features/          ← 【機能ごとの部品】担当者はまずここ
│   │   ├── posts/             ① types.ts / mockData.ts / PostCard.tsx
│   │   ├── trade/             ②
│   │   ├── community/         ③
│   │   ├── clubs/             ④ 部活・サークル機能
│   │   └── events/            ⑤
│   │
│   ├── components/        ← 【共通部品】全機能で使い回すもの（Card, Tag, ボタン…）
│   ├── constants/theme.ts ← 色・余白・文字サイズ
│   └── lib/               ← 認証窓口（auth.ts）や外部サービス接続（supabase.ts）
│
├── docs/                  ← ドキュメント（このファイルなど）
│   └── features/              機能ごとの仕様メモ・TODO
├── supabase/schema.sql    ← データベースのテーブル設計（下書き）
├── assets/                ← アイコンなどの画像
└── .github/               ← Issue / Pull Request のテンプレート
```

## 考え方

### `src/app/` は「画面」、`src/features/` は「中身」
- **`src/app/` のファイル**：その画面に何を並べるか（組み立て役）。
- **`src/features/<機能>/`**：その機能専用の部品・型・データ。

担当者は基本的に **自分の機能の `features/<機能>/` と、対応する画面ファイル** だけを触ります。
→ 他の人とファイルがぶつかりにくくなります。

### features の中身（どの機能も同じ形）

| ファイル | 役割 |
|----------|------|
| `types.ts` | データの形の定義（例：投稿は本文・日時・いいね数を持つ） |
| `mockData.ts` | 画面確認用のダミーデータ。**DB接続後は消す** |
| `XxxCard.tsx` | 1件分の見た目（部品） |
| （今後追加） | フォーム、詳細画面用の部品、データ取得処理 `api.ts` など |

### どこに置く？ 判断表

| 作るもの | 置き場所 |
|----------|----------|
| 新しい画面 | `src/app/` |
| ある機能でしか使わない部品 | `src/features/<機能>/` |
| 2つ以上の機能で使う部品 | `src/components/` |
| 色・サイズなどの共通設定 | `src/constants/theme.ts` |
| Supabase など外部との接続 | `src/lib/` |

## import の書き方

`@/` は `src/` を指します。

```ts
import { Card } from '@/components/Card';        // src/components/Card.tsx
import { PostCard } from '@/features/posts/PostCard';
```

## 命名ルール

- 部品（コンポーネント）のファイル：`PostCard.tsx`（大文字始まり）
- それ以外：`mockData.ts`, `types.ts`（小文字始まり）
- 画面ファイル（`src/app/`）：小文字・英語（ファイル名がそのまま画面のURL名になる）
- コードのコメントや説明は**日本語でOK**。分かりやすさ優先で。
