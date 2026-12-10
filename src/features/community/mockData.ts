import type { Community } from './types';

export const mockCommunities: Community[] = [
  {
    id: 'c1',
    name: '工学部1年 履修相談',
    description: '先輩に授業のことを気軽に質問できるグループです。',
    memberCount: 128,
    tags: ['学部', '1年生'],
  },
  {
    id: 'c2',
    name: 'ボードゲーム好きの集い',
    description: '学部・学年問わず、週1でボドゲします。',
    memberCount: 42,
    tags: ['趣味'],
  },
  {
    id: 'c3',
    name: '福岡グルメ部',
    description: '美味しいお店の情報交換とランチ会。',
    memberCount: 87,
    tags: ['趣味', 'ごはん'],
  },
];
