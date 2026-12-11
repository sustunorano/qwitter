import { isSupabaseConfigured } from '@/lib/supabase';

import type { PostsBackend } from './backend';
import { localBackend } from './localBackend';
import { remoteBackend } from './remoteBackend';

/**
 * 画面（src/app/(tabs)/index.tsx）はこのファイルの関数だけを使います。
 * Supabase の設定（.env）があれば全員で共有される Supabase に、なければ端末内の保存に切り替わります。
 */
const backend: PostsBackend = isSupabaseConfigured ? remoteBackend : localBackend;

/** true のとき、投稿はこの端末の中だけに保存される（お試しモード）。 */
export const isLocalMode = !isSupabaseConfigured;

export const getPosts = backend.getPosts;
export const createPost = backend.createPost;
export const deletePost = backend.deletePost;
export const setPostLike = backend.setLike;
export const createReply = backend.createReply;
