/**
 * アプリ全体で使う「色・余白・文字サイズ」をここにまとめています。
 * 見た目を変えたいときは、画面ファイルに直接色を書かずに、ここを編集してください。
 * （例：メインカラーを変えたい → colors.primary を書き換える）
 */

export const colors = {
  primary: '#1D4ED8', // メインカラー（ボタン・選択中タブなど）
  primarySoft: '#DBEAFE', // メインカラーの薄い版（タグの背景など）
  background: '#F3F4F6', // 画面の背景
  surface: '#FFFFFF', // カードの背景
  border: '#E5E7EB', // 枠線
  text: '#111827', // 通常の文字
  textSub: '#6B7280', // 補足の文字（日付・説明など）
  danger: '#DC2626', // 警告・エラー
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const fontSize = {
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
};

export const radius = {
  md: 12,
  pill: 999,
};
