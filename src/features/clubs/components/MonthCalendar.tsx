import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { buildMonthGrid, shiftMonth, todayKey, WEEKDAYS } from '../calendar';

export type CalendarDotItem = {
  id: string;
  title: string;
  color: string;
};

/**
 * 月間カレンダーUI部品（前月・今月・翌月移動＋日付タップ選択＋色分けイベント表示）。
 * 全体カレンダー（/clubs/calendar）と団体詳細のイベントタブの両方で使います。
 */
export function MonthCalendar({
  year,
  month,
  selectedDate,
  eventsByDate,
  onChangeMonth,
  onSelectDate,
}: {
  year: number;
  month: number;
  selectedDate: string | null;
  eventsByDate: Map<string, CalendarDotItem[]>;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDate: (dateKey: string) => void;
}) {
  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const today = useMemo(() => todayKey(), []);

  const goPrev = () => {
    const prev = shiftMonth(year, month, -1);
    onChangeMonth(prev.year, prev.month);
  };
  const goNext = () => {
    const next = shiftMonth(year, month, 1);
    onChangeMonth(next.year, next.month);
  };
  const goToday = () => {
    const now = new Date();
    onChangeMonth(now.getFullYear(), now.getMonth() + 1);
    onSelectDate(todayKey(now));
  };

  return (
    <Card style={styles.card}>
      <View style={styles.nav}>
        <Pressable style={styles.navBtn} onPress={goPrev} accessibilityRole="button" accessibilityLabel="前月">
          <Ionicons name="chevron-back" size={18} color={colors.primary} />
          <Text style={styles.navText}>前月</Text>
        </Pressable>
        <View style={styles.titleRow}>
          <Text style={styles.monthTitle}>
            {year}年 {month}月
          </Text>
          <Pressable style={styles.todayBtn} onPress={goToday} accessibilityRole="button">
            <Text style={styles.todayText}>今月</Text>
          </Pressable>
        </View>
        <Pressable style={styles.navBtn} onPress={goNext} accessibilityRole="button" accessibilityLabel="翌月">
          <Text style={styles.navText}>翌月</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </Pressable>
      </View>

      <View style={styles.weekHeader}>
        {WEEKDAYS.map((w, idx) => (
          <View key={w} style={styles.weekCell}>
            <Text
              style={[
                styles.weekText,
                idx === 0 && styles.sunday,
                idx === 6 && styles.saturday,
              ]}
            >
              {w}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell, idx) => {
          const items = eventsByDate.get(cell.dateKey) ?? [];
          const isSelected = selectedDate === cell.dateKey;
          const isToday = today === cell.dateKey;
          const dow = idx % 7;

          return (
            <Pressable
              key={cell.dateKey}
              style={[
                styles.cell,
                !cell.inMonth && styles.cellOut,
                isSelected && styles.cellSelected,
              ]}
              onPress={() => onSelectDate(cell.dateKey)}
              accessibilityRole="button"
              accessibilityLabel={`${cell.dateKey}（イベント${items.length}件）`}
              accessibilityState={{ selected: isSelected }}
            >
              <View style={[styles.dayBadge, isToday && styles.dayToday]}>
                <Text
                  style={[
                    styles.dayText,
                    dow === 0 && styles.sunday,
                    dow === 6 && styles.saturday,
                    !cell.inMonth && styles.dayOutText,
                    isToday && styles.dayTodayText,
                  ]}
                >
                  {cell.day}
                </Text>
              </View>
              <View style={styles.items}>
                {items.slice(0, 2).map((ev) => (
                  <View key={ev.id} style={[styles.pill, { backgroundColor: ev.color }]}>
                    <Text style={styles.pillText} numberOfLines={1}>
                      {ev.title}
                    </Text>
                  </View>
                ))}
                {items.length > 2 ? (
                  <Text style={styles.moreText}>+{items.length - 2}件</Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, gap: spacing.sm },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  navText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  monthTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '800' },
  todayBtn: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  todayText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  weekHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 4 },
  weekCell: { width: '14.2857%', alignItems: 'center' },
  weekText: { color: colors.textSub, fontSize: fontSize.sm, fontWeight: '700' },
  sunday: { color: '#DC2626' },
  saturday: { color: '#2563EB' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '14.2857%',
    minHeight: 68,
    padding: 2,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: 2,
  },
  cellOut: { backgroundColor: '#F9FAFB' },
  cellSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary, borderWidth: 1.5 },
  dayBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  dayToday: { backgroundColor: colors.primary },
  dayText: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600' },
  dayOutText: { color: '#9CA3AF' },
  dayTodayText: { color: '#FFFFFF', fontWeight: '800' },
  items: { gap: 2 },
  pill: { borderRadius: 4, paddingHorizontal: 3, paddingVertical: 1 },
  pillText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  moreText: { color: colors.textSub, fontSize: 10, textAlign: 'center', fontWeight: '600' },
});
