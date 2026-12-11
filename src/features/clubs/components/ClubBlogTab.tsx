import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { spacing } from '@/constants/theme';
import type { CurrentUser } from '@/lib/mockUsers';
import { useAsync } from '@/lib/useAsync';
import { createBlogPost, listBlogPosts } from '../api';
import { canContribute, canDeleteContent } from '../permissions';
import type { ClubListItem } from '../types';
import { BlogPostCard } from './BlogPostCard';
import { BlogPostDetailModal } from './BlogPostDetailModal';
import { BlogPostFormModal } from './BlogPostFormModal';

/** 団体詳細ページの「活動ブログ」タブ（仕様書 4-1, 4-5）。 */
export function ClubBlogTab({ club, user }: { club: ClubListItem; user: CurrentUser | null }) {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const load = useCallback(
    () => listBlogPosts(user?.id ?? null, { clubId: club.id }),
    [club.id, user?.id],
  );
  const { data: posts, error, loading, reload } = useAsync(load);

  const canWrite = canContribute(user, club.myRole);
  const selectedPost = posts?.find((p) => p.id === selectedPostId) ?? null;

  if (error) return <ErrorView error={error} onRetry={reload} />;
  if (loading && !posts) return <LoadingView />;

  return (
    <View style={styles.section}>
      <View style={styles.actionRow}>
        {canWrite ? (
          <Button label="＋ ブログを投稿" onPress={() => setFormOpen(true)} />
        ) : null}
        <Button
          label="📝 全団体の最新ブログへ"
          variant="secondary"
          onPress={() => router.push('/clubs/posts')}
        />
      </View>

      {!posts || posts.length === 0 ? (
        <EmptyState
          title="まだ活動ブログがありません"
          message={canWrite ? '「＋ ブログを投稿」から最初の記事を書いてみましょう。' : undefined}
        />
      ) : (
        posts.map((post) => (
          <BlogPostCard key={post.id} post={post} onPress={() => setSelectedPostId(post.id)} />
        ))
      )}

      <BlogPostFormModal
        visible={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={async (input) => {
          await createBlogPost(user, club.id, input);
          reload();
        }}
      />

      <BlogPostDetailModal
        post={selectedPost}
        user={user}
        canDelete={
          selectedPost !== null && canDeleteContent(user, club.myRole, selectedPost.authorId)
        }
        onClose={() => setSelectedPostId(null)}
        onChanged={reload}
        onDeleted={() => {
          setSelectedPostId(null);
          reload();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
