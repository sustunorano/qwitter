import type { Gathering } from './types';

export const mockGatherings: Gathering[] = [
  {
    id: 'e1',
    title: '博多で一緒にもつ鍋行こう！',
    type: 'ごはん',
    date: '今週土曜 18:00',
    place: '博多駅周辺',
    capacity: 6,
    joined: 3,
  },
  {
    id: 'e2',
    title: '週末フットサル（初心者歓迎）',
    type: 'スポーツ',
    date: '日曜 10:00',
    place: '伊都キャンパス グラウンド',
    capacity: 10,
    joined: 7,
  },
  {
    id: 'e3',
    title: '春休み 屋久島旅行メンバー募集',
    type: '旅行',
    date: '3/15〜3/18',
    place: '屋久島',
    capacity: 4,
    joined: 1,
  },
];
