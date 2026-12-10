/** ② 匿名物々交換 の型定義 */
export type TradeStatus = 'open' | 'negotiating' | 'done';

export type TradeItem = {
  id: string;
  title: string; // 出品物の名前
  description: string; // 説明（状態など）
  category: '教科書' | '日用品' | '家電' | 'その他';
  wanted: string; // 交換で欲しいもの
  status: TradeStatus; // open=募集中 / negotiating=交渉中 / done=成立
};

export const tradeStatusLabel: Record<TradeStatus, string> = {
  open: '募集中',
  negotiating: '交渉中',
  done: '成立',
};
