import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PostsBackend } from './backend';
import { mockPosts } from './mockData';
import type { Post } from './types';

const POSTS_STORAGE_KEY = '@qwitter/posts/v1';
const LOCAL_AUTHOR_ID = 'local-current-user';
const LOCAL_AUTHOR_LABEL = '匿名さん Q27';

async function load(): Promise<Post[]> {
  try {
    const stored = await AsyncStorage.getItem(POSTS_STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed as Post[];
    }
  } catch {
    // 壊れたデータは無視して初期データから始める
  }
  await save(mockPosts);
  return mockPosts;
}

async function save(posts: Post[]): Promise<void> {
  await AsyncStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
}

/** スマホの中だけに保存する版。他の人の投稿は見えません。Supabase未設定のときに使われます。 */
export const localBackend: PostsBackend = {
  getPosts: load,

  async createPost(input) {
    const post: Post = {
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
    await save([post, ...(await load())]);
    return post;
  },

  async deletePost(postId) {
    await save((await load()).filter((p) => p.id !== postId));
  },

  async setLike(postId, liked) {
    const posts = await load();
    await save(
      posts.map((p) =>
        p.id === postId && p.likedByMe !== liked
          ? { ...p, likedByMe: liked, likeCount: Math.max(0, p.likeCount + (liked ? 1 : -1)) }
          : p,
      ),
    );
  },

  async createReply(postId, body) {
    const reply = {
      id: `reply-${Date.now()}`,
      authorLabel: LOCAL_AUTHOR_LABEL,
      body: body.trim(),
      createdAt: 'たった今',
      isMine: true,
    };
    const posts = await load();
    await save(
      posts.map((p) =>
        p.id === postId ? { ...p, replies: [...p.replies, reply], replyCount: p.replyCount + 1 } : p,
      ),
    );
    return reply;
  },
};
