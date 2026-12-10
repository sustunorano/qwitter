import { FlatList, StyleSheet } from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { CircleCard } from '@/features/circles/CircleCard';
import { mockCircles } from '@/features/circles/mockData';
import { showComingSoon } from '@/lib/comingSoon';
import { spacing } from '@/constants/theme';

/**
 * ④ サークル勧誘・新歓 画面
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/circles.md
 * 今はダミーデータ（mockData.ts）を表示しているだけです。
 */
export default function CirclesScreen() {
  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.list}
        data={mockCircles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CircleCard circle={item} />}
      />
      <FloatingButton label="情報を発信する" onPress={() => showComingSoon('情報を発信する')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
});
