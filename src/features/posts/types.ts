/** 匿名投稿機能の型定義。Supabase移行時も画面側で扱いやすい形に統一します。 */
export const POST_MAX_LENGTH = 280;

export const POST_CATEGORIES = [
  'すべて',
  '日常',
  '質問',
  '授業',
  '相談',
  '雑談',
  'その他',
] as const;

export type PostCategory = Exclude<(typeof POST_CATEGORIES)[number], 'すべて'>;

export type PostReply = {
  id: string;
  authorLabel: string;
  body: string;
  createdAt: string;
  isMine?: boolean;
};

export type Post = {
  id: string;
  body: string;
  authorLabel: string;
  authorId: string;
  createdAt: string;
  likeCount: number;
  replyCount: number;
  category: PostCategory;
  tags: string[];
  likedByMe: boolean;
  isMine?: boolean;
  replies: PostReply[];
};

export type CreatePostInput = {
  body: string;
  category: PostCategory;
  tags: string[];
};
