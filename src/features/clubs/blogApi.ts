import { supabase } from '@/lib/supabase';
import { toError, throwIfError } from '@/lib/supabaseError';
import type { CurrentUser } from '@/lib/mockUsers';

import { assertConfigured, getMyRole } from './clubsApi';
import { canContribute, canDeleteContent, canLike } from './permissions';
import type { ClubPost } from './types';
import type { BlogPostInput } from './validation';

type PostRow = {
  id: string;
  club_id: string;
  author_id: string;
  title: string;
  body: string;
  activity_date: string | null;
  image_url: string | null;
  created_at: string;
  clubs: { name: string } | null;
  profiles: { name: string } | null;
  club_post_likes: { user_id: string }[];
};

const POST_COLUMNS =
  '*, clubs(name), profiles!author_id(name), club_post_likes(user_id)';

function rowToPost(row: PostRow, myUserId: string | null): ClubPost {
  return {
    id: row.id,
    clubId: row.club_id,
    clubName: row.clubs?.name ?? '（削除された団体）',
    authorId: row.author_id,
    authorName: row.profiles?.name ?? '（不明なユーザー）',
    title: row.title,
    body: row.body,
    activityDate: row.activity_date,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    likeCount: row.club_post_likes.length,
    likedByMe: myUserId !== null && row.club_post_likes.some((l) => l.user_id === myUserId),
  };
}

/** 記事一覧（新着順）。clubId を渡すとその団体だけ、渡さなければ全団体。 */
export async function listBlogPosts(
  myUserId: string | null,
  options: { clubId?: string; limit?: number } = {},
): Promise<ClubPost[]> {
  assertConfigured();
  let query = supabase.from('club_posts').select(POST_COLUMNS);
  if (options.clubId) query = query.eq('club_id', options.clubId);
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .limit(options.limit ?? 50)
    .overrideTypes<PostRow[], { merge: false }>();
  if (error) throw toError(error);
  return data.map((row) => rowToPost(row, myUserId));
}

export async function getBlogPost(postId: string, myUserId: string | null): Promise<ClubPost | null> {
  assertConfigured();
  const { data, error } = await supabase
    .from('club_posts')
    .select(POST_COLUMNS)
    .eq('id', postId)
    .limit(1)
    .overrideTypes<PostRow[], { merge: false }>();
  if (error) throw toError(error);
  return data[0] ? rowToPost(data[0], myUserId) : null;
}

export async function createBlogPost(
  user: CurrentUser | null,
  clubId: string,
  input: BlogPostInput,
): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!user || !canContribute(user, role)) {
    throw new Error('記事を投稿できるのは、この団体のメンバーだけです。');
  }
  throwIfError(
    await supabase.from('club_posts').insert({
      club_id: clubId,
      author_id: user.id,
      title: input.title,
      body: input.body,
      activity_date: input.activityDate,
      image_url: input.imageUrl,
    }),
  );
}

export async function deleteBlogPost(user: CurrentUser | null, post: ClubPost): Promise<void> {
  assertConfigured();
  const role = await getMyRole(post.clubId, user?.id ?? null);
  if (!canDeleteContent(user, role, post.authorId)) {
    throw new Error('この記事を削除する権限がありません。');
  }
  throwIfError(await supabase.from('club_posts').delete().eq('id', post.id));
}

/** いいねを付ける／外す。 */
export async function setBlogPostLike(
  user: CurrentUser | null,
  postId: string,
  liked: boolean,
): Promise<void> {
  assertConfigured();
  if (!user || !canLike(user)) throw new Error('いいねするにはログインが必要です。');
  if (liked) {
    throwIfError(
      await supabase
        .from('club_post_likes')
        .upsert({ post_id: postId, user_id: user.id }, { onConflict: 'post_id,user_id' }),
    );
  } else {
    throwIfError(
      await supabase.from('club_post_likes').delete().eq('post_id', postId).eq('user_id', user.id),
    );
  }
}
