import type { Circle } from './types';

export const mockCircles: Circle[] = [
  {
    id: 'ci1',
    name: 'テニスサークル SMASH',
    category: '運動系',
    description: '初心者大歓迎！週2回、伊都キャンパスで活動中。',
    nextEvent: { title: '新歓ミニ大会', date: '4/10(水) 16:00', place: '伊都テニスコート' },
  },
  {
    id: 'ci2',
    name: '軽音楽部',
    category: '文化系',
    description: 'バンドを組んでライブを目指します。楽器未経験もOK。',
    nextEvent: { title: '新歓ライブ', date: '4/12(金) 18:00', place: 'ビッグオレンジ' },
  },
  {
    id: 'ci3',
    name: 'プログラミング研究会',
    category: '学術系',
    description: 'アプリやゲームを作っています。',
  },
];
