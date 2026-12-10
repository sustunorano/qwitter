import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize } from '@/constants/theme';
import type { Circle } from './types';

/** サークル 1件分の表示。新歓イベントがあれば一緒に表示します。 */
export function CircleCard({ circle }: { circle: Circle }) {
  return (
    <Card>
      <Tag label={circle.category} />
      <Text style={styles.name}>{circle.name}</Text>
      <Text style={styles.desc}>{circle.description}</Text>
      {circle.nextEvent && (
        <Text style={styles.event}>
          🎉 {circle.nextEvent.title}｜{circle.nextEvent.date}｜{circle.nextEvent.place}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  name: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  desc: { color: colors.textSub, fontSize: fontSize.md },
  event: { color: colors.primary, fontSize: fontSize.md, fontWeight: '600' },
});
