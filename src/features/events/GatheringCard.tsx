import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize } from '@/constants/theme';
import type { Gathering } from './types';

/** お出かけ募集 1件分の表示。 */
export function GatheringCard({ gathering }: { gathering: Gathering }) {
  return (
    <Card>
      <Tag label={gathering.type} />
      <Text style={styles.title}>{gathering.title}</Text>
      <Text style={styles.sub}>📅 {gathering.date}</Text>
      <Text style={styles.sub}>📍 {gathering.place}</Text>
      <Text style={styles.count}>
        参加 {gathering.joined} / {gathering.capacity}人
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  sub: { color: colors.textSub, fontSize: fontSize.md },
  count: { color: colors.primary, fontSize: fontSize.md, fontWeight: '600' },
});
