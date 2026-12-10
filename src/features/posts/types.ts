/** ① 匿名投稿 の型定義 */
export type Post = {
  id: string;
  body: string; // 投稿本文
  authorLabel: string; // 表示名（匿名なので「匿名さん」など）
  createdAt: string; // 投稿時刻（今は表示用の文字列。本番では日時データにする）
  likeCount: number;
  replyCount: number;
};
