import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { fontSize, radius, spacing } from '@/constants/theme';
import { officialLabel, type MyRole, type OfficialStatus } from '../types';

const BADGE_STYLE: Record<Exclude<OfficialStatus, 'none'>, { bg: string; fg: string }> = {
  official_club: { bg: '#DBEAFE', fg: '#1D4ED8' }, // 公認部活：青
  official_circle: { bg: '#DCFCE7', fg: '#15803D' }, // 公認サークル：緑
};

/** 大学公認バッジ（認証アイコンつき）。未公認なら何も表示しない。 */
export function OfficialBadge({ status }: { status: OfficialStatus }) {
  if (status === 'none') return null;
  const { bg, fg } = BADGE_STYLE[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]} accessibilityLabel={officialLabel[status]}>
      <Ionicons name="checkmark-circle" size={14} color={fg} />
      <Text style={[styles.text, { color: fg }]}>{officialLabel[status]}</Text>
    </View>
  );
}

/** 自分の所属状態（代表／所属中）。未所属なら何も表示しない。 */
export function MembershipBadge({ role }: { role: MyRole }) {
  if (role === 'none') return null;
  return (
    <View style={[styles.badge, { backgroundColor: role === 'admin' ? '#FEF3C7' : '#E5E7EB' }]}>
      <Text style={[styles.text, { color: role === 'admin' ? '#B45309' : '#374151' }]}>
        {role === 'admin' ? '代表' : '所属中'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 2,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  text: { fontSize: fontSize.sm, fontWeight: '700' },
});
