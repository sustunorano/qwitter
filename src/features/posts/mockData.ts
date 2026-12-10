import type { Post } from './types';

/** 画面確認用のダミーデータ。バックエンド(Supabase)をつないだら削除します。 */
export const mockPosts: Post[] = [
  {
    id: 'p1',
    body: '伊都キャンパスのお昼、混まない学食ってどこですか？',
    authorLabel: '匿名さん',
    createdAt: '5分前',
    likeCount: 12,
    replyCount: 4,
  },
  {
    id: 'p2',
    body: '1年です。履修登録が全然わからない…先輩おすすめの授業教えてください！',
    authorLabel: '匿名さん',
    createdAt: '32分前',
    likeCount: 25,
    replyCount: 9,
  },
  {
    id: 'p3',
    body: '今日の生協、お弁当が全部売り切れてた😭',
    authorLabel: '匿名さん',
    createdAt: '1時間前',
    likeCount: 7,
    replyCount: 1,
  },
];
