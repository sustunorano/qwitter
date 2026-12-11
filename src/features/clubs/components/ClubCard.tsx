import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fontSize, spacing } from '@/constants/theme';
import { categoryColor, categoryLabel, type ClubListItem } from '../types';
import { MembershipBadge, OfficialBadge } from './OfficialBadge';

/** 一覧に並べる団体カード。左端の色帯はテーマカラー（なければカテゴリ色）。 */
export function ClubCard({
  club,
  showRequestBadge,
  onPress,
}: {
  club: ClubListItem;
  /** 運営管理者に「公認申請中」を目立たせるか */
  showRequestBadge?: boolean;
  onPress: () => void;
}) {
  const accent = club.themeColor ?? categoryColor[club.category];
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={club.name}>
      <Card style={styles.card}>
        <View style={[styles.accent, { backgroundColor: accent }]} />
        {club.coverImageUrl ? (
          <Image source={{ uri: club.coverImageUrl }} style={styles.cover} resizeMode="cover" />
        ) : null}
        <View style={styles.body}>
          <View style={styles.badges}>
            <OfficialBadge status={club.officialStatus} />
            <MembershipBadge role={club.myRole} />
            {showRequestBadge && club.verificationRequestStatus === 'pending' ? (
              <View style={styles.pending}>
                <Text style={styles.pendingText}>公認申請中</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.name}>{club.name}</Text>
          <Text style={styles.category}>{categoryLabel[club.category]}</Text>
          <Text style={styles.summary}>{club.summary}</Text>
          <View style={styles.footer}>
            <Text style={styles.sub} numberOfLines={1}>
              📍 {club.location ?? '活動場所は未定'}
            </Text>
            <Text style={styles.sub}>👥 {club.memberCount}人</Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden', gap: 0 },
  accent: { height: 6 },
  cover: { width: '100%', height: 140 },
  body: { padding: spacing.lg, gap: spacing.xs },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  name: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginTop: spacing.xs },
  category: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
  summary: { color: colors.text, fontSize: fontSize.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  sub: { color: colors.textSub, fontSize: fontSize.sm, flexShrink: 1 },
  pending: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pendingText: { color: '#B91C1C', fontSize: fontSize.sm, fontWeight: '700' },
});
