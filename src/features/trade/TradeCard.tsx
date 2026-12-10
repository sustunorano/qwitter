import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize, spacing } from '@/constants/theme';
import { tradeStatusLabel, type TradeItem } from './types';

/** 物々交換の出品 1件分の表示。 */
export function TradeCard({ item }: { item: TradeItem }) {
  return (
    <Card>
      <View style={styles.tags}>
        <Tag label={item.category} />
        <Tag label={tradeStatusLabel[item.status]} />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc}>{item.description}</Text>
      <Text style={styles.wanted}>🔁 欲しいもの：{item.wanted}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', gap: spacing.sm },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  desc: { color: colors.textSub, fontSize: fontSize.md },
  wanted: { color: colors.text, fontSize: fontSize.md },
});
