import type { CreatePostInput, Post, PostReply } from './types';

/**
 * 投稿データの「保存先」が持つべき機能の一覧（約束事）。
 * 保存先は2種類あり、どちらも同じ形で使えるようにしています。
 *   - localBackend.ts  … スマホの中だけに保存（Supabase未設定のお試し用）
 *   - remoteBackend.ts … Supabase に保存（全員で共有。本番用）
 */
export type PostsBackend = {
  getPosts(): Promise<Post[]>;
  createPost(input: CreatePostInput): Promise<Post>;
  deletePost(postId: string): Promise<void>;
  setLike(postId: string, liked: boolean): Promise<void>;
  createReply(postId: string, body: string): Promise<PostReply>;
};
