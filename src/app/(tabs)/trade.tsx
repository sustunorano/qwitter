import { FlatList, StyleSheet } from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TradeCard } from '@/features/trade/TradeCard';
import { mockTradeItems } from '@/features/trade/mockData';
import { showComingSoon } from '@/lib/comingSoon';
import { spacing } from '@/constants/theme';

/**
 * ② 匿名物々交換 画面
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/trade.md
 * 今はダミーデータ（mockData.ts）を表示しているだけです。
 */
export default function TradeScreen() {
  return (
    <ScreenContainer>
      <FlatList
        contentContainerStyle={styles.list}
        data={mockTradeItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TradeCard item={item} />}
      />
      <FloatingButton label="出品する" onPress={() => showComingSoon('出品する')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 96 },
});
