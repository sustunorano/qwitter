import { FlatList, StyleSheet } from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { CommunityCard } from '@/features/community/CommunityCard';
import { mockCommunities } from '@/features/community/mockData';
import { showComingSoon } from '@/lib/comingSoon';
import { spacing } from '@/constants/theme';

/**
 * ③ コミュニティ 画面
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/community.md
 * 今はダミーデータ（mockData.ts）を表示しているだけです。
 */
export default function CommunityScreen() {
  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.list}
        data={mockCommunities}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CommunityCard community={item} />}
      />
      <FloatingButton label="作成する" onPress={() => showComingSoon('作成する')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
});
