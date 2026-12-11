import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { formatDateJa, formatTimeRange } from '../calendar';
import {
  categoryColor,
  categoryLabel,
  eventTypeLabel,
  type ClubCategory,
  type ClubEvent,
  type OfficialStatus,
} from '../types';
import { OfficialBadge } from './OfficialBadge';

/** イベント1件分の表示カード。全体カレンダーでは団体名リンクも表示できます。 */
export function EventCard({
  event,
  clubInfo,
  onPressClub,
  onDelete,
}: {
  event: ClubEvent;
  clubInfo?: { name: string; category: ClubCategory; officialStatus: OfficialStatus };
  onPressClub?: () => void;
  onDelete?: () => void;
}) {
  const accent = clubInfo ? categoryColor[clubInfo.category] : colors.primary;

  return (
    <Card style={styles.card}>
      <View style={[styles.stripe, { backgroundColor: accent }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.badges}>
            <Tag label={eventTypeLabel[event.eventType]} />
            {clubInfo ? (
              <View style={[styles.catBadge, { borderColor: accent }]}>
                <Text style={[styles.catText, { color: accent }]}>{categoryLabel[clubInfo.category]}</Text>
              </View>
            ) : null}
            {clubInfo ? <OfficialBadge status={clubInfo.officialStatus} /> : null}
          </View>
          {onDelete ? (
            <Pressable
              onPress={onDelete}
              style={styles.deleteBtn}
              accessibilityRole="button"
              accessibilityLabel="イベントを削除"
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={styles.deleteText}>削除</Text>
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.title}>{event.title}</Text>

        <Text style={styles.meta}>
          📅 {formatDateJa(event.eventDate)} ／ 🕒 {formatTimeRange(event.startTime, event.endTime)}
        </Text>
        {event.location ? <Text style={styles.meta}>📍 {event.location}</Text> : null}
        {event.description ? <Text style={styles.desc}>{event.description}</Text> : null}

        {clubInfo && onPressClub ? (
          <Pressable style={styles.clubLink} onPress={onPressClub} accessibilityRole="link">
            <Ionicons name="people-outline" size={16} color={colors.primary} />
            <Text style={styles.clubLinkText}>{clubInfo.name} のページへ</Text>
            <Ionicons name="chevron-forward" size={15} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', padding: 0, overflow: 'hidden', gap: 0 },
  stripe: { width: 6 },
  body: { flex: 1, padding: spacing.lg, gap: spacing.xs },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, flex: 1 },
  catBadge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  catText: { fontSize: fontSize.sm, fontWeight: '700' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, padding: 4 },
  deleteText: { color: colors.danger, fontSize: fontSize.sm, fontWeight: '600' },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginTop: 2 },
  meta: { color: colors.textSub, fontSize: fontSize.md },
  desc: { color: colors.text, fontSize: fontSize.md, lineHeight: 20, marginTop: 2 },
  clubLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    paddingVertical: 4,
  },
  clubLinkText: { color: colors.primary, fontSize: fontSize.md, fontWeight: '700' },
});
