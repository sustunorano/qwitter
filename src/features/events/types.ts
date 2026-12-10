/** ⑤ お出かけ・メンバー募集 の型定義 */
export type Gathering = {
  id: string;
  title: string;
  type: 'ごはん' | '旅行' | 'スポーツ' | 'その他';
  date: string; // 今は表示用の文字列
  place: string;
  capacity: number; // 募集人数
  joined: number; // 参加済みの人数
};
