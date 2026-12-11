import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { colors, fontSize, spacing } from '@/constants/theme';
import { confirmDialog, notify } from '@/lib/dialog';
import type { CurrentUser } from '@/lib/mockUsers';
import { useAsync } from '@/lib/useAsync';
import { createEvent, deleteEvent, listClubEvents } from '../api';
import { formatDateJa, groupByDate } from '../calendar';
import { canContribute } from '../permissions';
import { categoryColor, type ClubEvent, type ClubListItem } from '../types';
import { EventCard } from './EventCard';
import { EventFormModal } from './EventFormModal';
import { MonthCalendar, type CalendarDotItem } from './MonthCalendar';

/** 団体詳細ページの「イベント・カレンダー」タブ（仕様書 4-1, 4-4）。 */
export function ClubEventsTab({ club, user }: { club: ClubListItem; user: CurrentUser | null }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(() => listClubEvents(club.id), [club.id]);
  const { data: events, error, loading, reload } = useAsync(load);

  const canEdit = canContribute(user, club.myRole);
  const color = club.themeColor ?? categoryColor[club.category];

  const eventsByDate = useMemo(() => {
    const grouped = groupByDate(events ?? []);
    const map = new Map<string, CalendarDotItem[]>();
    for (const [dateKey, list] of grouped.entries()) {
      map.set(
        dateKey,
        list.map((ev) => ({ id: ev.id, title: ev.title, color })),
      );
    }
    return map;
  }, [events, color]);

  const visibleEvents = useMemo(() => {
    if (!events) return [];
    if (!selectedDate) return events;
    return events.filter((e) => e.eventDate === selectedDate);
  }, [events, selectedDate]);

  const handleDelete = async (ev: ClubEvent) => {
    const ok = await confirmDialog('イベントを削除', `「${ev.title}」を削除しますか？`, '削除する', true);
    if (!ok) return;
    try {
      await deleteEvent(user, ev);
      reload();
    } catch (e) {
      notify('削除できませんでした', e instanceof Error ? e.message : undefined);
    }
  };

  if (error) return <ErrorView error={error} onRetry={reload} />;
  if (loading && !events) return <LoadingView />;

  return (
    <View style={styles.section}>
      <View style={styles.actionRow}>
        {canEdit ? (
          <Button label="＋ イベントを登録" onPress={() => setModalOpen(true)} />
        ) : null}
        <Button
          label="📅 全体カレンダーへ"
          variant="secondary"
          onPress={() => router.push('/clubs/calendar')}
        />
      </View>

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
          {selectedDate ? `${formatDateJa(selectedDate)} の予定` : 'すべてのイベント予定'}
          （{visibleEvents.length}件）
        </Text>
        {selectedDate ? (
          <Pressable onPress={() => setSelectedDate(null)} accessibilityRole="button">
            <Text style={styles.clearLink}>すべて表示</Text>
          </Pressable>
        ) : null}
      </View>

      {visibleEvents.length === 0 ? (
        <EmptyState
          title={selectedDate ? 'この日の予定はありません' : 'まだイベント予定がありません'}
          message={canEdit ? '「＋ イベントを登録」から予定を追加できます。' : undefined}
        />
      ) : (
        visibleEvents.map((ev) => (
          <EventCard
            key={ev.id}
            event={ev}
            onDelete={canEdit ? () => handleDelete(ev) : undefined}
          />
        ))
      )}

      {modalOpen ? (
        <EventFormModal
          visible
        initialDate={selectedDate}
        onClose={() => setModalOpen(false)}
        onSubmit={async (input) => {
          await createEvent(user, club.id, input);
          reload();
        }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  clearLink: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
});
