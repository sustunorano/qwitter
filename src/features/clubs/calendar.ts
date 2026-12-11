import type { CalendarEvent, ClubCategory } from './types';

/**
 * カレンダー計算（画面に依存しない純粋な関数）。
 * 日付は 'YYYY-MM-DD' の文字列で扱い、タイムゾーンのズレを避けます。
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** 今日の日付キー（端末のローカル時間） */
export function todayKey(now: Date = new Date()): string {
  return toDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export type CalendarCell = {
  dateKey: string;
  day: number;
  inMonth: boolean; // その月の日か（前後の月の埋め草なら false）
};

/** 月間カレンダーの升目。日曜始まり、常に7の倍数のセル数（5〜6週）。month は 1〜12。 */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month - 1, 1);
  const startOffset = first.getDay(); // 0=日曜
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let i = startOffset; i > 0; i--) {
    const d = new Date(year, month - 1, 1 - i);
    cells.push({ dateKey: toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate()), day: d.getDate(), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ dateKey: toDateKey(year, month, day), day, inMonth: true });
  }
  let next = 1;
  while (cells.length % 7 !== 0) {
    const d = new Date(year, month, next++);
    cells.push({ dateKey: toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate()), day: d.getDate(), inMonth: false });
  }
  return cells;
}

/** 前月・翌月へ移動した (year, month) を返す。 */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month - 1 + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/** 月の最初の日と最後の日（DBの検索範囲用）。 */
export function monthRange(year: number, month: number): { from: string; to: string } {
  return {
    from: toDateKey(year, month, 1),
    to: toDateKey(year, month, new Date(year, month, 0).getDate()),
  };
}

/** カレンダーに表示する範囲（前後の月の埋め草も含む）。 */
export function gridRange(year: number, month: number): { from: string; to: string } {
  const grid = buildMonthGrid(year, month);
  return { from: grid[0].dateKey, to: grid[grid.length - 1].dateKey };
}

/** 日付ごとにイベントをまとめ、各日の中は開始時刻順にする。 */
export function groupByDate<T extends { eventDate: string; startTime: string | null }>(
  events: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const event of events) {
    const list = map.get(event.eventDate) ?? [];
    list.push(event);
    map.set(event.eventDate, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));
  }
  return map;
}

export type CalendarEventFilter = {
  category: ClubCategory | 'all';
  officialOnly: boolean;
  mineOnly: boolean;
};

export const DEFAULT_EVENT_FILTER: CalendarEventFilter = {
  category: 'all',
  officialOnly: false,
  mineOnly: false,
};

/** カテゴリ・公認のみ・自分の所属団体のみ、で絞り込む。 */
export function filterEvents(
  events: CalendarEvent[],
  filter: CalendarEventFilter,
  myClubIds: ReadonlySet<string>,
): CalendarEvent[] {
  return events.filter((e) => {
    if (filter.category !== 'all' && e.clubCategory !== filter.category) return false;
    if (filter.officialOnly && e.clubOfficialStatus === 'none') return false;
    if (filter.mineOnly && !myClubIds.has(e.clubId)) return false;
    return true;
  });
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
export { WEEKDAYS };

/** '2026-05-04' → '5月4日(月)' */
export function formatDateJa(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()];
  return `${m}月${d}日(${weekday})`;
}

/** '18:00:00' → '18:00' */
export function trimTime(time: string | null): string | null {
  return time ? time.slice(0, 5) : null;
}

export function formatTimeRange(start: string | null, end: string | null): string {
  if (start && end) return `${start}〜${end}`;
  if (start) return `${start}〜`;
  return '時間未定';
}
