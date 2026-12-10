# Qwitter（仮）｜九大生の、九大生による、つながりを生み出すSNS

九州大学の学生向け交流アプリです。学年・学部・サークルの垣根を越えて、自然につながるきっかけをつくります。
（アプリ名は仮です。決まったら `app.json` の `name` を変更します）

## 主な機能

| # | 機能 | 概要 | 画面ファイル | 仕様メモ |
|---|------|------|--------------|----------|
| ① | 匿名投稿 | 日常・悩み・質問を匿名で投稿 | [`src/app/(tabs)/index.tsx`](src/app/(tabs)/index.tsx) | [posts.md](docs/features/posts.md) |
| ② | 匿名物々交換 | 教科書や日用品を交換（お金は使わない） | [`trade.tsx`](src/app/(tabs)/trade.tsx) | [trade.md](docs/features/trade.md) |
| ③ | コミュニティ | 共通点でグループを作成、グループチャット | [`community.tsx`](src/app/(tabs)/community.tsx) | [community.md](docs/features/community.md) |
| ④ | サークル勧誘・新歓 | サークルの活動・イベント発信、学生証で九大生確認 | [`circles.tsx`](src/app/(tabs)/circles.tsx) | [circles.md](docs/features/circles.md) |
| ⑤ | お出かけ・メンバー募集 | ごはん・旅行・スポーツの仲間募集 | [`events.tsx`](src/app/(tabs)/events.tsx) | [events.md](docs/features/events.md) |

> 現在は「雛形」の状態です。各画面はダミーデータを表示しているだけで、ログインやデータ保存はまだありません。

## 使っている技術

| 役割 | 技術 | ひとこと説明 |
|------|------|--------------|
| アプリ本体 | [Expo](https://expo.dev) (React Native) | iPhone / Android 両方のアプリを1つのコードで作れる |
| 言語 | TypeScript | JavaScript に「型」を足したもの。間違いに早く気づける |
| 画面遷移 | Expo Router | `src/app/` にファイルを置くと、それが1つの画面になる |
| バックエンド | [Supabase](https://supabase.com) | データベース・ログイン・画像保存をまとめて使えるサービス |

## まず読む順番（初めての人へ）

1. [docs/01-setup.md](docs/01-setup.md) … パソコンの準備と、アプリを動かすまで
2. [docs/02-git-github-guide.md](docs/02-git-github-guide.md) … Git / GitHub の使い方（**チーム開発のルール**）
3. [docs/04-project-structure.md](docs/04-project-structure.md) … どのフォルダに何があるか
4. [docs/05-how-to-add-feature.md](docs/05-how-to-add-feature.md) … 機能の作り方（具体例つき）
5. [docs/03-supabase-setup.md](docs/03-supabase-setup.md) … データベース担当の人向け

## とにかく動かしたい人

```bash
git clone https://github.com/sustunorano/qwitter.git
cd qwitter
npm install
npm start
```

表示された QR コードを、スマホの **Expo Go** アプリで読み取ると動きます。詳しくは [docs/01-setup.md](docs/01-setup.md)。

## チームで守るルール（3行まとめ）

1. `main` ブランチには**直接プッシュしない**。必ず自分のブランチを作って Pull Request を出す。
2. 1つの Issue（作業メモ）につき 1つのブランチ・1つの Pull Request。
3. わからないことは1人で悩まず、すぐ質問する。
