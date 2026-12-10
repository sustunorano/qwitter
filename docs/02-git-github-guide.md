# 02. Git / GitHub の使い方（チーム開発ルール）

## 用語

| 用語 | 意味 |
|------|------|
| リポジトリ | プロジェクト全体の保管場所（GitHub上にある） |
| clone | リポジトリを自分のパソコンにコピーすること |
| ブランチ | 「作業用の枝」。`main` を壊さずに安全に作業できる |
| commit | 変更を記録すること（セーブポイントを作る） |
| push | 自分のパソコンの記録をGitHubに送ること |
| Pull Request (PR) | 「私の変更を main に取り込んでください」というお願い |
| Issue | 「やること」のメモ。1作業につき1つ作る |

## 全体の流れ

```mermaid
flowchart LR
  A["Issueを選ぶ/作る"] --> B["mainを最新にする"]
  B --> C["ブランチを作る"]
  C --> D["コードを書く"]
  D --> E["commit"]
  E --> F["push"]
  F --> G["Pull Requestを出す"]
  G --> H["レビュー→mainに取り込み"]
  H --> B
```

## 手順（毎回これをやる）

### 1. Issue を選ぶ
GitHub の **Issues** タブから、自分が担当する作業を決めます。なければ「New issue」で作ります。
Issue の番号（例：`#12`）を覚えておきます。

### 2. main を最新にする

```bash
git checkout main
git pull
```

### 3. 自分のブランチを作る

```bash
git checkout -b feature/12-post-form
```

ブランチ名のルール：`種類/Issue番号-やること(英語)`

| 種類 | 使う場面 | 例 |
|------|----------|-----|
| `feature/` | 新しい機能 | `feature/12-post-form` |
| `fix/` | バグ修正 | `fix/20-tab-icon` |
| `docs/` | ドキュメントのみ | `docs/5-update-readme` |

### 4. コードを書く
VS Code で編集して、`npm start` で動作確認します。

### 5. commit する

```bash
git status                 # 何を変更したか確認
git add .                  # 変更をまとめる
git commit -m "投稿フォームの画面を追加 (#12)"
```

コミットメッセージは「**何をしたか**」を日本語で短く書き、最後に Issue 番号を付けます。
小さい単位でこまめにコミットするのがコツです。

### 6. push する

```bash
git push -u origin feature/12-post-form
```

（2回目以降は `git push` だけでOK）

### 7. Pull Request を作る
push すると GitHub に「Compare & pull request」ボタンが出ます。
テンプレートに沿って書き、**Reviewers** にチームメンバーを指定します。
説明欄に `Closes #12` と書くと、取り込み時に Issue が自動で閉じます。

### 8. レビューを受けて、取り込み
- 指摘があれば、同じブランチで修正して push（PR は自動更新されます）
- 承認されたら **Merge** します
- 取り込んだら 2. に戻ります

## ルール

- ✅ `main` に直接 push しない
- ✅ 自分の担当ファイル以外は、むやみに大きく書き換えない（必要なら相談）
- ✅ PR は小さく。1つの PR で変更するのは目安 300 行以内
- ✅ `.env` やパスワード・APIキーは**絶対にコミットしない**
- ✅ 他の人の PR にはできるだけ早くコメントする。「ありがとう」「動きました！」だけでも歓迎

## 困ったとき

| 状況 | 対処 |
|------|------|
| 間違えたブランチで作業してしまった | まだ commit していなければ `git stash` → 正しいブランチに移動 → `git stash pop` |
| `git pull` で「conflict（衝突）」と出た | 慌てず、チームに画面を共有して一緒に解決する。1人で強引に進めない |
| 直前のコミットメッセージを直したい | まだ push していなければ `git commit --amend` |
| 何をしたか分からなくなった | `git status` と `git log --oneline` を見て相談 |

## 担当の分け方（目安）

機能ごとに `src/features/<機能名>/` と `src/app/(tabs)/<画面>.tsx` が分かれているので、
**機能単位で担当を分ければ、ほとんど衝突しません。** 共通部品（`src/components/` など）を変えるときだけ、事前にチームへ連絡しましょう。
