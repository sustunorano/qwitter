import { ensureSignedIn } from '@/lib/auth';
import { formatRelativeTime } from '@/lib/formatTime';
import { supabase } from '@/lib/supabase';

import type { PostsBackend } from './backend';
import type { Post, PostCategory, PostReply } from './types';

/** Supabase の posts / post_likes / post_replies テーブルの1行ぶんの形（supabase/schema.sql 参照）。 */
type ReplyRow = { id: string; author_id: string; body: string; created_at: string };
type PostRow = {
  id: string;
  author_id: string;
  body: string;
  category: PostCategory;
  tags: string[];
  created_at: string;
  post_likes: { user_id: string }[];
  post_replies: ReplyRow[];
};

/** 匿名ユーザーIDから「匿名さん A1B2」のような表示名を作る（同じ人はいつも同じ名前）。 */
function authorLabel(authorId: string): string {
  return `匿名さん ${authorId.slice(0, 4).toUpperCase()}`;
}

function toReply(row: ReplyRow, myId: string): PostReply {
  return {
    id: row.id,
    authorLabel: authorLabel(row.author_id),
    body: row.body,
    createdAt: formatRelativeTime(row.created_at),
    isMine: row.author_id === myId,
  };
}

function toPost(row: PostRow, myId: string): Post {
  const replies = [...row.post_replies]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((r) => toReply(r, myId));
  return {
    id: row.id,
    body: row.body,
    authorLabel: authorLabel(row.author_id),
    authorId: row.author_id,
    createdAt: formatRelativeTime(row.created_at),
    likeCount: row.post_likes.length,
    replyCount: replies.length,
    category: row.category,
    tags: row.tags,
    likedByMe: row.post_likes.some((l) => l.user_id === myId),
    isMine: row.author_id === myId,
    replies,
  };
}

function fail(error: { message: string }): never {
  throw new Error(error.message);
}

const POST_COLUMNS =
  'id, author_id, body, category, tags, created_at, post_likes(user_id), post_replies(id, author_id, body, created_at)';

/** Supabase に保存する版。アプリを入れている全員が同じ投稿を見られます。 */
export const remoteBackend: PostsBackend = {
  async getPosts() {
    const myId = await ensureSignedIn();
    const { data, error } = await supabase
      .from('posts')
      .select(POST_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(100)
      .overrideTypes<PostRow[], { merge: false }>();
    if (error) fail(error);
    return data.map((row) => toPost(row, myId));
  },

  async createPost(input) {
    const myId = await ensureSignedIn();
    const { data, error } = await supabase
      .from('posts')
      .insert({ body: input.body.trim(), category: input.category, tags: input.tags })
      .select(POST_COLUMNS)
      .single()
      .overrideTypes<PostRow, { merge: false }>();
    if (error) fail(error);
    return toPost(data, myId);
  },

  async deletePost(postId) {
    await ensureSignedIn();
    const { error } = await supabase.from('posts').delete().eq('id', postId);
    if (error) fail(error);
  },

  async setLike(postId, liked) {
    const myId = await ensureSignedIn();
    const { error } = liked
      ? await supabase.from('post_likes').upsert({ post_id: postId, user_id: myId })
      : await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', myId);
    if (error) fail(error);
  },

  async createReply(postId, body) {
    const myId = await ensureSignedIn();
    const { data, error } = await supabase
      .from('post_replies')
      .insert({ post_id: postId, body: body.trim() })
      .select('id, author_id, body, created_at')
      .single()
      .overrideTypes<ReplyRow, { merge: false }>();
    if (error) fail(error);
    return toReply(data, myId);
  },
};
