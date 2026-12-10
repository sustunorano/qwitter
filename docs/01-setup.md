# 01. 開発環境のセットアップ

最初に1回だけやる準備です。つまずいたらスクリーンショットを撮ってチームに質問しましょう。

## 1. 必要なものをインストール

| ツール | 用途 | 入手先 |
|--------|------|--------|
| Git | 変更履歴の管理 | https://git-scm.com/downloads |
| Node.js（**LTS版**） | アプリを動かす土台 | https://nodejs.org/ja |
| VS Code | コードを書くエディタ | https://code.visualstudio.com/ |
| Expo Go（スマホアプリ） | 作ったアプリをスマホで確認 | App Store / Google Play で「Expo Go」を検索 |

インストール後、ターミナル（Windows は PowerShell / Mac は「ターミナル」）で確認します。

```bash
git --version
node --version
npm --version
```

バージョンが表示されればOKです。

## 2. プロジェクトを手元にコピーする（clone）

```bash
git clone https://github.com/sustunorano/qwitter.git
cd qwitter
```

## 3. 必要な部品をインストールする

```bash
npm install
```

数分かかります。`node_modules` というフォルダができますが、これはGitには上げません（自動で除外されます）。

## 4. アプリを起動する

```bash
npm start
```

- ターミナルに **QR コード** が出ます。
- iPhone：標準カメラで読み取る → Expo Go で開く
- Android：Expo Go アプリ内の「Scan QR code」で読み取る
- パソコンとスマホは**同じWi-Fi**に接続してください。
- ブラウザで確認したいだけなら、起動後に `w` キーを押すか `npm run web` を実行します。

コードを保存すると、スマホの画面が自動で更新されます。

## 5. おすすめ VS Code 拡張機能

このプロジェクトを VS Code で開くと、おすすめ拡張機能が表示されます。「すべてインストール」を押してください。

## よくあるトラブル

| 症状 | 対処 |
|------|------|
| QRコードを読み取っても開けない | 同じWi-Fiか確認。ダメなら `npx expo start --tunnel` |
| `npm install` で赤いエラー | Node.js が LTS 版か確認 (`node --version`) |
| 画面が更新されない | ターミナルで `r` キーを押す（リロード） |
| 変な挙動が直らない | `npx expo start --clear`（キャッシュ削除して起動） |

## コードのチェック

提出（Pull Request）の前に、次の2つを実行してエラーが出ないか確認しましょう。

```bash
npm run typecheck   # 型のチェック
npm run lint        # 書き方のチェック
```
