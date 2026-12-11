import { router, Stack } from 'expo-router';
import { useCallback, useState, type ReactElement } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { pageListStyle } from '@/components/PageScroll';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { colors, fontSize, spacing } from '@/constants/theme';
import { listBlogPosts, listClubs } from '@/features/clubs/api';
import { BlogPostCard } from '@/features/clubs/components/BlogPostCard';
import { BlogPostDetailModal } from '@/features/clubs/components/BlogPostDetailModal';
import { canDeleteContent } from '@/features/clubs/permissions';
import type { MyRole } from '@/features/clubs/types';
import { useCurrentUser } from '@/lib/auth';
import { useAsync } from '@/lib/useAsync';

/** /clubs/posts … 全団体の最新活動ブログ一覧（新着順・詳細モーダル・写真拡大・いいね）。 */
export default function AllClubPostsScreen() {
  const user = useCurrentUser();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [posts, clubs] = await Promise.all([
      listBlogPosts(user?.id ?? null),
      listClubs(user?.id ?? null),
    ]);
    const roleByClub = new Map<string, MyRole>();
    for (const c of clubs) roleByClub.set(c.id, c.myRole);
    return { posts, roleByClub };
  }, [user?.id]);

  const { data, error, loading, reload } = useAsync(load);
  const posts = data?.posts;
  const selectedPost = posts?.find((p) => p.id === selectedPostId) ?? null;
  const selectedClubRole = selectedPost ? (data?.roleByClub.get(selectedPost.clubId) ?? 'none') : 'none';

  let emptyView: ReactElement | undefined;
  if (error) {
    emptyView = <ErrorView error={error} onRetry={reload} />;
  } else if (loading && !posts) {
    emptyView = <LoadingView />;
  } else if (posts && posts.length === 0) {
    emptyView = (
      <EmptyState
        title="まだ活動ブログがありません"
        message="各サークルの詳細ページから活動ブログを投稿すると、ここに新着順で並びます。"
        actionLabel="サークル一覧へ"
        onAction={() => router.push('/clubs')}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: '最新活動ブログ' }} />
      <FlatList
        style={styles.list}
        contentContainerStyle={pageListStyle}
        data={emptyView ? [] : (posts ?? [])}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.subtitle}>全団体の最新の活動レポートを新着順でチェックできます。</Text>
          </View>
        }
        ListEmptyComponent={emptyView}
        refreshing={loading && !!posts}
        onRefresh={reload}
        renderItem={({ item }) => (
          <BlogPostCard
            post={item}
            showClubName
            onPress={() => setSelectedPostId(item.id)}
            onPressClub={() => router.push(`/clubs/${item.clubId}`)}
          />
        )}
      />

      <BlogPostDetailModal
        post={selectedPost}
        user={user}
        canDelete={
          selectedPost !== null &&
          canDeleteContent(user, selectedClubRole, selectedPost.authorId)
        }
        onClose={() => setSelectedPostId(null)}
        onPressClub={
          selectedPost
            ? () => {
                const targetId = selectedPost.clubId;
                setSelectedPostId(null);
                router.push(`/clubs/${targetId}`);
              }
            : undefined
        }
        onChanged={reload}
        onDeleted={() => {
          setSelectedPostId(null);
          reload();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  header: { marginBottom: spacing.xs },
  subtitle: { color: colors.textSub, fontSize: fontSize.md },
});
