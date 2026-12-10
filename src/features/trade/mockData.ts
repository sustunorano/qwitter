import type { TradeItem } from './types';

export const mockTradeItems: TradeItem[] = [
  {
    id: 't1',
    title: '線形代数学 教科書',
    description: '書き込み少なめ。2年前期まで使用。',
    category: '教科書',
    wanted: '微分積分学の教科書',
    status: 'open',
  },
  {
    id: 't2',
    title: '電気ケトル',
    description: '一人暮らしで1年使用。動作に問題なし。',
    category: '家電',
    wanted: 'なんでも（相談可）',
    status: 'negotiating',
  },
  {
    id: 't3',
    title: 'TOEIC公式問題集',
    description: '未使用に近いです。',
    category: '教科書',
    wanted: '文房具セット',
    status: 'open',
  },
];
