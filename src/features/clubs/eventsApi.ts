import { supabase } from '@/lib/supabase';
import { toError, throwIfError } from '@/lib/supabaseError';
import type { CurrentUser } from '@/lib/mockUsers';

import { assertConfigured, getMyRole } from './clubsApi';
import { trimTime } from './calendar';
import { canContribute } from './permissions';
import type { CalendarEvent, ClubCategory, ClubEvent, EventType, OfficialStatus } from './types';
import type { EventInput } from './validation';

type EventRow = {
  id: string;
  club_id: string;
  title: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  event_type: EventType;
  description: string | null;
  created_by: string;
};

type EventRowWithClub = EventRow & {
  clubs: { name: string; category: ClubCategory; official_status: OfficialStatus } | null;
};

function rowToEvent(row: EventRow): ClubEvent {
  return {
    id: row.id,
    clubId: row.club_id,
    title: row.title,
    eventDate: row.event_date,
    startTime: trimTime(row.start_time),
    endTime: trimTime(row.end_time),
    location: row.location,
    eventType: row.event_type,
    description: row.description,
    createdBy: row.created_by,
  };
}

/** ある団体のイベント一覧（日付の早い順）。 */
export async function listClubEvents(clubId: string): Promise<ClubEvent[]> {
  assertConfigured();
  const { data, error } = await supabase
    .from('club_events')
    .select('*')
    .eq('club_id', clubId)
    .order('event_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: false })
    .overrideTypes<EventRow[], { merge: false }>();
  if (error) throw toError(error);
  return data.map(rowToEvent);
}

/** 全団体のイベント（期間指定。団体の情報つき）。カレンダー用。 */
export async function listCalendarEvents(from: string, to: string): Promise<CalendarEvent[]> {
  assertConfigured();
  const { data, error } = await supabase
    .from('club_events')
    .select('*, clubs(name, category, official_status)')
    .gte('event_date', from)
    .lte('event_date', to)
    .order('event_date', { ascending: true })
    .overrideTypes<EventRowWithClub[], { merge: false }>();
  if (error) throw toError(error);
  return data.map((row) => ({
    ...rowToEvent(row),
    clubName: row.clubs?.name ?? '（削除された団体）',
    clubCategory: row.clubs?.category ?? 'other',
    clubOfficialStatus: row.clubs?.official_status ?? 'none',
  }));
}

export async function createEvent(
  user: CurrentUser | null,
  clubId: string,
  input: EventInput,
): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!user || !canContribute(user, role)) {
    throw new Error('イベントを登録できるのは、この団体のメンバーだけです。');
  }
  throwIfError(
    await supabase.from('club_events').insert({
      club_id: clubId,
      title: input.title,
      event_date: input.eventDate,
      start_time: input.startTime,
      end_time: input.endTime,
      location: input.location,
      event_type: input.eventType,
      description: input.description,
      created_by: user.id,
    }),
  );
}

export async function deleteEvent(user: CurrentUser | null, event: ClubEvent): Promise<void> {
  assertConfigured();
  const role = await getMyRole(event.clubId, user?.id ?? null);
  if (!canContribute(user, role)) {
    throw new Error('このイベントを削除する権限がありません。');
  }
  throwIfError(await supabase.from('club_events').delete().eq('id', event.id));
}
