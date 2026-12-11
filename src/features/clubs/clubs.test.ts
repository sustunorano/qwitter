import { describe, expect, it } from 'vitest';

import {
  buildMonthGrid,
  filterEvents,
  formatDateJa,
  formatTimeRange,
  groupByDate,
  shiftMonth,
} from './calendar';
import { filterClubs } from './filters';
import { createInitialSeedData } from './seedData';
import type { CalendarEvent, ClubListItem } from './types';
import { blogPostSchema, clubSchema, eventSchema, validate } from './validation';

describe('サークル検索・フィルタ（仕様書 4-1）', () => {
  const seed = createInitialSeedData(new Date('2026-04-10T00:00:00Z'));
  const items: ClubListItem[] = seed.clubs.map((c) => ({ ...c, memberCount: 3, myRole: 'none' }));

  it('キーワード（団体名・紹介文・場所）で絞り込める', () => {
    expect(filterClubs(items, { keyword: 'バンド', category: 'all', officialOnly: false }).map((c) => c.name)).toEqual([
      '九大軽音楽部',
    ]);
    expect(filterClubs(items, { keyword: 'テニスコート', category: 'all', officialOnly: false }).map((c) => c.name)).toEqual([
      'テニスサークル SMASH',
    ]);
  });

  it('カテゴリと公認ステータスで絞り込める', () => {
    const sports = filterClubs(items, { keyword: '', category: 'sports', officialOnly: false });
    expect(sports.length).toBe(2);
    const officialSports = filterClubs(items, { keyword: '', category: 'sports', officialOnly: true });
    expect(officialSports.map((c) => c.name)).toEqual(['テニスサークル SMASH']);
  });
});

describe('月間カレンダー・イベント絞り込み（仕様書 4-4）', () => {
  it('月間グリッドは常に7の倍数セルで生成される', () => {
    const grid = buildMonthGrid(2026, 4);
    expect(grid.length % 7).toBe(0);
    expect(grid.filter((c) => c.inMonth).length).toBe(30);
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  });

  it('日付ごとに時刻順でグループ化・絞り込みできる', () => {
    const events: CalendarEvent[] = [
      {
        id: '1',
        clubId: 'c1',
        clubName: '軽音',
        clubCategory: 'culture',
        clubOfficialStatus: 'official_club',
        title: '夜ライブ',
        eventDate: '2026-04-10',
        startTime: '19:00',
        endTime: null,
        location: null,
        eventType: 'welcome',
        description: null,
        createdBy: 'u1',
      },
      {
        id: '2',
        clubId: 'c2',
        clubName: 'フットサル',
        clubCategory: 'sports',
        clubOfficialStatus: 'none',
        title: '朝練',
        eventDate: '2026-04-10',
        startTime: '10:00',
        endTime: '12:00',
        location: null,
        eventType: 'practice',
        description: null,
        createdBy: 'u2',
      },
    ];
    const grouped = groupByDate(events);
    expect(grouped.get('2026-04-10')?.map((e) => e.id)).toEqual(['2', '1']);
    expect(
      filterEvents(events, { category: 'all', officialOnly: true, mineOnly: false }, new Set()).map(
        (e) => e.id,
      ),
    ).toEqual(['1']);
    expect(
      filterEvents(events, { category: 'all', officialOnly: false, mineOnly: true }, new Set(['c2'])).map(
        (e) => e.id,
      ),
    ).toEqual(['2']);
    expect(formatDateJa('2026-04-10')).toContain('4月10日');
    expect(formatTimeRange('10:00', '12:00')).toBe('10:00〜12:00');
  });
});

describe('入力バリデーション（仕様書 4-1, 4-4, 4-5）', () => {
  it('団体の文字数上限をチェックする', () => {
    expect(
      validate(clubSchema, {
        name: '',
        category: 'sports',
        summary: '紹介',
        description: '',
        schedule: '',
        location: '',
        themeColor: null,
        coverImageUrl: null,
      }).ok,
    ).toBe(false);

    const ok = validate(clubSchema, {
      name: 'テストサークル',
      category: 'sports',
      summary: 'ひとこと紹介',
      description: '',
      schedule: '',
      location: '',
      themeColor: '#2563EB',
      coverImageUrl: null,
    });
    expect(ok.ok).toBe(true);
  });

  it('イベントの終了時刻が開始時刻より前ならエラーにする', () => {
    const res = validate(eventSchema, {
      title: '練習',
      eventDate: '2026-04-15',
      startTime: '18:00',
      endTime: '17:00',
      location: '',
      eventType: 'practice',
      description: '',
    });
    expect(res.ok).toBe(false);
  });

  it('ブログ記事のタイトル80字・本文2000字をチェックする', () => {
    expect(
      validate(blogPostSchema, {
        title: 'あ'.repeat(81),
        body: '本文',
        activityDate: '2026-04-10',
        imageUrl: null,
      }).ok,
    ).toBe(false);

    expect(
      validate(blogPostSchema, {
        title: '春ライブ報告',
        body: '楽しかったです！',
        activityDate: '',
        imageUrl: null,
      }).ok,
    ).toBe(true);
  });
});
