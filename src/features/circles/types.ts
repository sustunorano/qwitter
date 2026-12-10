/** ④ サークル勧誘・新歓 の型定義 */
export type Circle = {
  id: string;
  name: string;
  category: '運動系' | '文化系' | '学術系' | 'その他';
  description: string;
  nextEvent?: {
    title: string;
    date: string; // 今は表示用の文字列
    place: string;
  };
};
