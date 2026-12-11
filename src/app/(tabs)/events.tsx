import { FlatList, StyleSheet } from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { GatheringCard } from '@/features/events/GatheringCard';
import { mockGatherings } from '@/features/events/mockData';
import { showComingSoon } from '@/lib/comingSoon';
import { spacing } from '@/constants/theme';

/**
 * ⑤ お出かけ・メンバー募集 画面
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/events.md
 * 今はダミーデータ（mockData.ts）を表示しているだけです。
 */
export default function EventsScreen() {
  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.list}
        data={mockGatherings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <GatheringCard gathering={item} />}
      />
      <FloatingButton label="募集する" onPress={() => showComingSoon('募集する')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
});
