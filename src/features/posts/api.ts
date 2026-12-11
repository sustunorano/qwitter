import AsyncStorage from '@react-native-async-storage/async-storage';

import { mockPosts } from './mockData';
import type { CreatePostInput, Post, PostReply } from './types';

const POSTS_STORAGE_KEY = '@qwitter/posts/v1';
const LOCAL_AUTHOR_ID = 'local-current-user';
const LOCAL_AUTHOR_LABEL = '匿名さん Q27';

/**
 * 投稿データの入出力をまとめた層です。
 * 現在はAsyncStorageを利用し、Supabase移行時はこのファイルの実装を差し替えます。
 */
export async function getPosts(): Promise<Post[]> {
  try {
    const stored = await AsyncStorage.getItem(POSTS_STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed as Post[];
    }

    await savePosts(mockPosts);
    return mockPosts;
  } catch {
    return mockPosts;
  }
}

export async function savePosts(posts: Post[]): Promise<void> {
  await AsyncStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
}

export function createPost(input: CreatePostInput): Post {
  return {
    id: `post-${Date.now()}`,
    body: input.body.trim(),
    authorLabel: LOCAL_AUTHOR_LABEL,
    authorId: LOCAL_AUTHOR_ID,
    createdAt: 'たった今',
    likeCount: 0,
    replyCount: 0,
    category: input.category,
    tags: input.tags,
    likedByMe: false,
    isMine: true,
    replies: [],
  };
}

export function togglePostLike(post: Post): Post {
  const likedByMe = !post.likedByMe;
  return {
    ...post,
    likedByMe,
    likeCount: Math.max(0, post.likeCount + (likedByMe ? 1 : -1)),
  };
}

export function createReply(body: string): PostReply {
  return {
    id: `reply-${Date.now()}`,
    authorLabel: LOCAL_AUTHOR_LABEL,
    body: body.trim(),
    createdAt: 'たった今',
    isMine: true,
  };
}
