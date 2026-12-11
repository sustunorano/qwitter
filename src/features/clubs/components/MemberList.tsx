import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '@/constants/theme';
import type { ClubMember } from '../types';

/** メンバー一覧。代表には「代表」バッジを付ける。 */
export function MemberList({ members }: { members: ClubMember[] }) {
  return (
    <View style={styles.list}>
      {members.map((m) => (
        <View key={m.userId} style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{m.name.slice(0, 1)}</Text>
          </View>
          <View style={styles.body}>
            <Text style={styles.name}>{m.name}</Text>
            <Text style={styles.sub}>{[m.faculty, m.grade].filter(Boolean).join(' ') || '—'}</Text>
          </View>
          {m.role === 'admin' ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>代表</Text>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primary, fontWeight: '700' },
  body: { flex: 1 },
  name: { color: colors.text, fontSize: fontSize.md, fontWeight: '600' },
  sub: { color: colors.textSub, fontSize: fontSize.sm },
  badge: { backgroundColor: '#FEF3C7', borderRadius: 999, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  badgeText: { color: '#B45309', fontSize: fontSize.sm, fontWeight: '700' },
});
