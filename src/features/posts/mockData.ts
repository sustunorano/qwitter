import type { Post } from './types';

/** 画面確認用の初期データ。初回起動時にローカル保存領域へ読み込みます。 */
export const mockPosts: Post[] = [
  {
    id: 'p1',
    body: '伊都キャンパスのお昼、混まない学食ってどこですか？',
    authorLabel: '匿名さん A42',
    authorId: 'demo-a42',
    createdAt: '5分前',
    likeCount: 12,
    replyCount: 2,
    category: '質問',
    tags: ['伊都キャンパス', '学食'],
    likedByMe: false,
    replies: [
      {
        id: 'r1',
        authorLabel: '匿名さん B17',
        body: '時間を少しずらすと比較的空いています！',
        createdAt: '3分前',
      },
      {
        id: 'r2',
        authorLabel: '匿名さん C83',
        body: 'ビッグさんどもおすすめです。',
        createdAt: '1分前',
      },
    ],
  },
  {
    id: 'p2',
    body: '1年です。履修登録が全然わからない…先輩おすすめの授業教えてください！',
    authorLabel: '匿名さん B17',
    authorId: 'demo-b17',
    createdAt: '32分前',
    likeCount: 25,
    replyCount: 1,
    category: '授業',
    tags: ['履修登録', '1年生'],
    likedByMe: false,
    replies: [
      {
        id: 'r3',
        authorLabel: '匿名さん D21',
        body: 'シラバスを見ながら先輩に聞くのが確実だよ！',
        createdAt: '20分前',
      },
    ],
  },
  {
    id: 'p3',
    body: '今日の生協、お弁当が全部売り切れてた…！',
    authorLabel: '匿名さん C83',
    authorId: 'demo-c83',
    createdAt: '1時間前',
    likeCount: 7,
    replyCount: 0,
    category: '日常',
    tags: ['生協'],
    likedByMe: false,
    replies: [],
  },
];
