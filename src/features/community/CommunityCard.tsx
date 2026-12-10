import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize, spacing } from '@/constants/theme';
import type { Community } from './types';

/** コミュニティ 1件分の表示。 */
export function CommunityCard({ community }: { community: Community }) {
  return (
    <Card>
      <Text style={styles.name}>{community.name}</Text>
      <Text style={styles.desc}>{community.description}</Text>
      <View style={styles.footer}>
        <View style={styles.tags}>
          {community.tags.map((tag) => (
            <Tag key={tag} label={tag} />
          ))}
        </View>
        <Text style={styles.sub}>👥 {community.memberCount}人</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  name: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  desc: { color: colors.textSub, fontSize: fontSize.md },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tags: { flexDirection: 'row', gap: spacing.sm },
  sub: { color: colors.textSub, fontSize: fontSize.sm },
});
