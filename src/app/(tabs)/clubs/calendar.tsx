import { router, Stack } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PageScroll } from '@/components/PageScroll';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { listCalendarEvents, listMyClubIds } from '@/features/clubs/api';
import {
  DEFAULT_EVENT_FILTER,
  filterEvents,
  formatDateJa,
  gridRange,
  groupByDate,
  monthRange,
  todayKey,
  type CalendarEventFilter,
} from '@/features/clubs/calendar';
import { EventCard } from '@/features/clubs/components/EventCard';
import { MonthCalendar, type CalendarDotItem } from '@/features/clubs/components/MonthCalendar';
import { CLUB_CATEGORIES, categoryColor, categoryLabel } from '@/features/clubs/types';
import { useCurrentUser } from '@/lib/auth';
import { notify } from '@/lib/dialog';
import { useAsync } from '@/lib/useAsync';

/** /clubs/calendar … 全団体の月間イベントカレンダー（色分け・日付詳細・絞り込み）。 */
export default function ClubsCalendarScreen() {
  const user = useCurrentUser();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(todayKey(now));
  const [filter, setFilter] = useState<CalendarEventFilter>(DEFAULT_EVENT_FILTER);

  const activeFilter = useMemo(
    () => (user ? filter : { ...filter, mineOnly: false }),
    [user, filter],
  );

  const load = useCallback(async () => {
    const range = gridRange(year, month);
    const [events, myClubIds] = await Promise.all([
      listCalendarEvents(range.from, range.to),
      listMyClubIds(user?.id ?? null),
    ]);
    return { events, myClubIds };
  }, [year, month, user?.id]);

  const { data, error, loading, reload } = useAsync(load);

  const filteredEvents = useMemo(() => {
    if (!data) return [];
    return filterEvents(data.events, activeFilter, data.myClubIds);
  }, [data, activeFilter]);

  const eventsByDate = useMemo(() => {
    const grouped = groupByDate(filteredEvents);
    const map = new Map<string, CalendarDotItem[]>();
    for (const [dateKey, list] of grouped.entries()) {
      map.set(
        dateKey,
        list.map((ev) => ({
          id: ev.id,
          title: ev.title,
          color: categoryColor[ev.clubCategory],
        })),
      );
    }
    return map;
  }, [filteredEvents]);

  const visibleList = useMemo(() => {
    if (selectedDate) {
      return filteredEvents.filter((e) => e.eventDate === selectedDate);
    }
    const mRange = monthRange(year, month);
    return filteredEvents.filter((e) => e.eventDate >= mRange.from && e.eventDate <= mRange.to);
  }, [filteredEvents, selectedDate, year, month]);

  const toggleMineOnly = () => {
    if (!user) {
      notify('ログインが必要です', '所属団体のイベントで絞り込むには、右上からユーザーを選んでください。');
      return;
    }
    setFilter((f) => ({ ...f, mineOnly: !f.mineOnly }));
  };

  return (
    <>
      <Stack.Screen options={{ title: 'イベントカレンダー' }} />
      <PageScroll onRefresh={reload} refreshing={loading && !!data}>
        <View style={styles.filterGroup}>
          <View style={styles.chips}>
            <Chip
              label="すべて"
              selected={activeFilter.category === 'all'}
              onPress={() => setFilter((f) => ({ ...f, category: 'all' }))}
            />
            {CLUB_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={categoryLabel[cat]}
                dotColor={categoryColor[cat]}
                selected={activeFilter.category === cat}
                onPress={() => setFilter((f) => ({ ...f, category: cat }))}
              />
            ))}
          </View>
          <View style={styles.chips}>
            <Chip
              label="✔ 公認団体のみ"
              selected={activeFilter.officialOnly}
              onPress={() => setFilter((f) => ({ ...f, officialOnly: !f.officialOnly }))}
            />
            <Chip
              label="👤 自分の所属団体のみ"
              selected={activeFilter.mineOnly}
              onPress={toggleMineOnly}
            />
          </View>
        </View>

        {error ? (
          <ErrorView error={error} onRetry={reload} />
        ) : loading && !data ? (
          <LoadingView />
        ) : (
          <>
            <MonthCalendar
              year={year}
              month={month}
              selectedDate={selectedDate}
              eventsByDate={eventsByDate}
              onChangeMonth={(y, m) => {
                setYear(y);
                setMonth(m);
                setSelectedDate(null);
              }}
              onSelectDate={(d) => setSelectedDate((prev) => (prev === d ? null : d))}
            />

            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>
                {selectedDate
                  ? `${formatDateJa(selectedDate)} のイベント`
                  : `${year}年${month}月 のイベント`}
                （{visibleList.length}件）
              </Text>
              {selectedDate ? (
                <Pressable onPress={() => setSelectedDate(null)} accessibilityRole="button">
                  <Text style={styles.showMonthText}>この月の全予定を表示</Text>
                </Pressable>
              ) : null}
            </View>

            {visibleList.length === 0 ? (
              <EmptyState
                title={selectedDate ? 'この日のイベントはありません' : 'この月のイベントはありません'}
                message={
                  selectedDate
                    ? 'カレンダーの色が付いた日付をタップするか、「この月の全予定を表示」を押してください。'
                    : '絞り込み条件を変えるか、別の月を見てみてください。'
                }
                actionLabel={selectedDate ? 'この月の全予定を表示' : undefined}
                onAction={selectedDate ? () => setSelectedDate(null) : undefined}
              />
            ) : (
              visibleList.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  clubInfo={{
                    name: ev.clubName,
                    category: ev.clubCategory,
                    officialStatus: ev.clubOfficialStatus,
                  }}
                  onPressClub={() => router.push(`/clubs/${ev.clubId}`)}
                />
              ))
            )}
          </>
        )}
      </PageScroll>
    </>
  );
}

function Chip({
  label,
  dotColor,
  selected,
  onPress,
}: {
  label: string;
  dotColor?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      {dotColor ? (
        <View style={[styles.dot, { backgroundColor: selected ? '#FFFFFF' : dotColor }]} />
      ) : null}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filterGroup: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { color: colors.textSub, fontSize: fontSize.sm },
  chipTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  showMonthText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
});
