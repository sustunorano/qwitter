import { FlatList, StyleSheet } from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { PostCard } from '@/features/posts/PostCard';
import { mockPosts } from '@/features/posts/mockData';
import { showComingSoon } from '@/lib/comingSoon';
import { spacing } from '@/constants/theme';

/**
 * ① 匿名投稿 画面
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/posts.md
 * 今はダミーデータ（mockData.ts）を表示しているだけです。
 */
export default function PostsScreen() {
  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.list}
        data={mockPosts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} />}
      />
      <FloatingButton label="投稿する" onPress={() => showComingSoon('投稿する')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
});
