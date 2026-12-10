/** ③ コミュニティ の型定義 */
export type Community = {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  tags: string[]; // 例：['学部', '1年生', '趣味']
};
