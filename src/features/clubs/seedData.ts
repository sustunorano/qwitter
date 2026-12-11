import { toDateKey } from './calendar';
import type { Club, ClubEvent, MemberRole } from './types';

/**
 * `.env`（Supabase接続情報）がまだ設定されていない環境でも、
 * `npm start` ですぐに全機能を動かして試せるようにするための初期シードデータ。
 * 内容は `supabase/seed.sql` と同じ構成（5ロール検証用の6団体・メンバー・今月のイベント・ブログ）です。
 */

export type SeedProfile = {
  id: string;
  name: string;
  email: string;
  faculty: string | null;
  grade: string | null;
  isSystemAdmin: boolean;
};

export type SeedMembership = {
  clubId: string;
  userId: string;
  role: MemberRole;
  joinedAt: string;
};

export type SeedBlogPost = {
  id: string;
  clubId: string;
  authorId: string;
  title: string;
  body: string;
  activityDate: string | null;
  imageUrl: string | null;
  createdAt: string;
  likedUserIds: string[];
};

export type MockStoreData = {
  profiles: SeedProfile[];
  clubs: Club[];
  memberships: SeedMembership[];
  events: ClubEvent[];
  posts: SeedBlogPost[];
};

function monthDay(dayOffsetFrom1st: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), 1 + dayOffsetFrom1st);
  return toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function daysAgoDate(days: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  return toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function daysAgoIso(days: number, now = new Date()): string {
  return new Date(now.getTime() - days * 86400000).toISOString();
}

export function createInitialSeedData(now = new Date()): MockStoreData {
  const profiles: SeedProfile[] = [
    { id: '11111111-1111-1111-1111-111111111111', name: '山田 太郎', email: 'taro.yamada@s.kyushu-u.ac.jp', faculty: '工学部', grade: '2年', isSystemAdmin: false },
    { id: '22222222-2222-2222-2222-222222222222', name: '佐藤 花子', email: 'hanako.sato@s.kyushu-u.ac.jp', faculty: '文学部', grade: '3年', isSystemAdmin: false },
    { id: '33333333-3333-3333-3333-333333333333', name: '鈴木 次郎', email: 'jiro.suzuki@s.kyushu-u.ac.jp', faculty: '経済学部', grade: '1年', isSystemAdmin: false },
    { id: '99999999-9999-9999-9999-999999999999', name: '運営 管理者', email: 'admin@s.kyushu-u.ac.jp', faculty: '事務局', grade: null, isSystemAdmin: true },
    { id: '44444444-4444-4444-4444-444444444444', name: '田中 健', email: 'ken.tanaka@s.kyushu-u.ac.jp', faculty: '理学部', grade: '3年', isSystemAdmin: false },
    { id: '55555555-5555-5555-5555-555555555555', name: '高橋 美咲', email: 'misaki.takahashi@s.kyushu-u.ac.jp', faculty: '芸術工学部', grade: '2年', isSystemAdmin: false },
    { id: '66666666-6666-6666-6666-666666666666', name: '伊藤 大輝', email: 'daiki.ito@s.kyushu-u.ac.jp', faculty: '農学部', grade: '4年', isSystemAdmin: false },
  ];

  const clubs: Club[] = [
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000001',
      name: '九大軽音楽部',
      category: 'culture',
      summary: 'バンドを組んでライブを目指そう！初心者も大歓迎',
      description: 'ロック・ポップス・ジャズなど、ジャンル問わずバンドを組んで活動しています。\n年に4回のライブがあり、新入生はまず先輩バンドに混ざって経験を積めます。楽器の貸し出しもあります。',
      schedule: '毎週 火・木 18:00〜21:00',
      location: '伊都キャンパス 学生会館',
      coverImageUrl: null,
      themeColor: '#7C3AED',
      officialStatus: 'official_club',
      verificationRequestType: 'official_club',
      verificationRequestStatus: 'approved',
      createdBy: '11111111-1111-1111-1111-111111111111',
      createdAt: daysAgoIso(20, now),
    },
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000002',
      name: 'ボランティアサークル HAND',
      category: 'volunteer',
      summary: '地域のお祭りや清掃活動で、福岡の街を元気に！',
      description: '月2回の地域清掃、夏祭りの運営補助、児童館でのイベント企画などを行っています。\n学部・学年を問わず、気軽に参加できます。',
      schedule: '第2・第4土曜 10:00〜',
      location: '伊都キャンパス センター1号館前',
      coverImageUrl: null,
      themeColor: '#16A34A',
      officialStatus: 'none',
      verificationRequestType: 'official_circle',
      verificationRequestStatus: 'pending',
      createdBy: '22222222-2222-2222-2222-222222222222',
      createdAt: daysAgoIso(18, now),
    },
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000003',
      name: 'テニスサークル SMASH',
      category: 'sports',
      summary: '初心者歓迎のゆるテニス。週2回、伊都コートで活動中',
      description: '経験者も初心者も一緒に楽しめるテニスサークルです。\n学期ごとに交流戦と打ち上げがあります。',
      schedule: '毎週 月・水 16:30〜18:30',
      location: '伊都キャンパス テニスコート',
      coverImageUrl: null,
      themeColor: '#2563EB',
      officialStatus: 'official_circle',
      verificationRequestType: 'official_circle',
      verificationRequestStatus: 'approved',
      createdBy: '44444444-4444-4444-4444-444444444444',
      createdAt: daysAgoIso(16, now),
    },
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000004',
      name: 'プログラミング研究会',
      category: 'academic',
      summary: 'アプリ・ゲーム・Web開発をみんなで作る',
      description: 'チームでアプリを作ったり、競技プログラミングの勉強会をしたりしています。\n未経験でも、先輩が一から教えます。',
      schedule: '毎週 金 18:00〜',
      location: '伊都キャンパス ウエスト1号館',
      coverImageUrl: null,
      themeColor: '#0891B2',
      officialStatus: 'none',
      verificationRequestType: 'official_club',
      verificationRequestStatus: 'rejected',
      createdBy: '55555555-5555-5555-5555-555555555555',
      createdAt: daysAgoIso(14, now),
    },
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000005',
      name: '写真部',
      category: 'culture',
      summary: '福岡の風景を撮りに出かけます',
      description: '月1回の撮影会と、学園祭での写真展を開催しています。カメラがなくてもスマホでOK。',
      schedule: '月1回 土曜',
      location: '福岡市内各所',
      coverImageUrl: null,
      themeColor: '#D97706',
      officialStatus: 'none',
      verificationRequestType: null,
      verificationRequestStatus: 'none',
      createdBy: '66666666-6666-6666-6666-666666666666',
      createdAt: daysAgoIso(12, now),
    },
    {
      id: 'aaaaaaaa-0000-0000-0000-000000000006',
      name: 'フットサルサークル FUTSAL九州',
      category: 'sports',
      summary: '週末はみんなでボールを蹴ろう',
      description: '社会人チームとの交流試合もあります。',
      schedule: '毎週 日 10:00〜12:00',
      location: '伊都キャンパス グラウンド',
      coverImageUrl: null,
      themeColor: '#DC2626',
      officialStatus: 'none',
      verificationRequestType: null,
      verificationRequestStatus: 'none',
      createdBy: '44444444-4444-4444-4444-444444444444',
      createdAt: daysAgoIso(10, now),
    },
  ];

  const memberships: SeedMembership[] = [
    ...clubs.map((c) => ({ clubId: c.id, userId: c.createdBy, role: 'admin' as const, joinedAt: c.createdAt })),
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000001', userId: '22222222-2222-2222-2222-222222222222', role: 'member', joinedAt: daysAgoIso(9, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000001', userId: '55555555-5555-5555-5555-555555555555', role: 'member', joinedAt: daysAgoIso(8, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000001', userId: '66666666-6666-6666-6666-666666666666', role: 'member', joinedAt: daysAgoIso(7, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000002', userId: '66666666-6666-6666-6666-666666666666', role: 'member', joinedAt: daysAgoIso(7, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000003', userId: '55555555-5555-5555-5555-555555555555', role: 'member', joinedAt: daysAgoIso(6, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000003', userId: '66666666-6666-6666-6666-666666666666', role: 'member', joinedAt: daysAgoIso(5, now) },
    { clubId: 'aaaaaaaa-0000-0000-0000-000000000004', userId: '44444444-4444-4444-4444-444444444444', role: 'member', joinedAt: daysAgoIso(5, now) },
  ];

  const events: ClubEvent[] = [
    { id: 'ev-1', clubId: 'aaaaaaaa-0000-0000-0000-000000000001', title: '新歓ライブ', eventDate: monthDay(4, now), startTime: '18:00', endTime: '20:00', location: 'ビッグオレンジ', eventType: 'welcome', description: '新入生向けのライブです。見学だけでもOK！', createdBy: '11111111-1111-1111-1111-111111111111' },
    { id: 'ev-2', clubId: 'aaaaaaaa-0000-0000-0000-000000000001', title: 'バンド練習', eventDate: monthDay(8, now), startTime: '18:00', endTime: '21:00', location: '学生会館 スタジオ', eventType: 'practice', description: null, createdBy: '11111111-1111-1111-1111-111111111111' },
    { id: 'ev-3', clubId: 'aaaaaaaa-0000-0000-0000-000000000001', title: '打ち上げ交流会', eventDate: monthDay(18, now), startTime: '19:00', endTime: null, location: '天神 居酒屋', eventType: 'social', description: null, createdBy: '11111111-1111-1111-1111-111111111111' },
    { id: 'ev-4', clubId: 'aaaaaaaa-0000-0000-0000-000000000002', title: '大濠公園 清掃活動', eventDate: monthDay(11, now), startTime: '10:00', endTime: '12:00', location: '大濠公園', eventType: 'practice', description: '軍手は貸し出します。', createdBy: '22222222-2222-2222-2222-222222222222' },
    { id: 'ev-5', clubId: 'aaaaaaaa-0000-0000-0000-000000000003', title: '新歓ミニ大会', eventDate: monthDay(4, now), startTime: '16:00', endTime: '18:00', location: 'テニスコート', eventType: 'welcome', description: '初心者OK。ラケット貸します。', createdBy: '44444444-4444-4444-4444-444444444444' },
    { id: 'ev-6', clubId: 'aaaaaaaa-0000-0000-0000-000000000003', title: '他大学との交流戦', eventDate: monthDay(21, now), startTime: '13:00', endTime: '17:00', location: '福岡大学コート', eventType: 'match', description: null, createdBy: '44444444-4444-4444-4444-444444444444' },
    { id: 'ev-7', clubId: 'aaaaaaaa-0000-0000-0000-000000000004', title: 'ハッカソン', eventDate: monthDay(14, now), startTime: '10:00', endTime: '18:00', location: 'ウエスト1号館 演習室', eventType: 'other', description: '1日でアプリを作ります。', createdBy: '55555555-5555-5555-5555-555555555555' },
    { id: 'ev-8', clubId: 'aaaaaaaa-0000-0000-0000-000000000005', title: '撮影会 in 糸島', eventDate: monthDay(24, now), startTime: '09:00', endTime: '15:00', location: '糸島', eventType: 'practice', description: null, createdBy: '66666666-6666-6666-6666-666666666666' },
    { id: 'ev-9', clubId: 'aaaaaaaa-0000-0000-0000-000000000006', title: 'フットサル体験会', eventDate: monthDay(11, now), startTime: '10:00', endTime: '12:00', location: 'グラウンド', eventType: 'welcome', description: null, createdBy: '44444444-4444-4444-4444-444444444444' },
  ];

  const posts: SeedBlogPost[] = [
    { id: 'bbbbbbbb-0000-0000-0000-000000000001', clubId: 'aaaaaaaa-0000-0000-0000-000000000001', authorId: '11111111-1111-1111-1111-111111111111', title: '春ライブ、大成功でした！', body: '先日の春ライブには200人以上が来てくれました。\n新入生バンドも初ステージを無事終えて、打ち上げは大盛り上がり。次回は夏ライブです！', activityDate: daysAgoDate(3, now), imageUrl: null, createdAt: daysAgoIso(3, now), likedUserIds: ['22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', '66666666-6666-6666-6666-666666666666'] },
    { id: 'bbbbbbbb-0000-0000-0000-000000000002', clubId: 'aaaaaaaa-0000-0000-0000-000000000001', authorId: '55555555-5555-5555-5555-555555555555', title: '新しいアンプが届きました', body: '部費で新しいギターアンプを購入しました。みんな大切に使おう。', activityDate: daysAgoDate(10, now), imageUrl: null, createdAt: daysAgoIso(10, now), likedUserIds: [] },
    { id: 'bbbbbbbb-0000-0000-0000-000000000003', clubId: 'aaaaaaaa-0000-0000-0000-000000000002', authorId: '22222222-2222-2222-2222-222222222222', title: '今月の清掃活動レポート', body: '今月は15人が集まって、公園のごみを約30kg回収しました。\nご参加ありがとうございました！', activityDate: daysAgoDate(5, now), imageUrl: null, createdAt: daysAgoIso(5, now), likedUserIds: ['66666666-6666-6666-6666-666666666666'] },
    { id: 'bbbbbbbb-0000-0000-0000-000000000004', clubId: 'aaaaaaaa-0000-0000-0000-000000000003', authorId: '44444444-4444-4444-4444-444444444444', title: '練習風景', body: '今日は雨上がりで最高のコンディション。ダブルスの練習をしました。', activityDate: daysAgoDate(1, now), imageUrl: null, createdAt: daysAgoIso(1, now), likedUserIds: ['55555555-5555-5555-5555-555555555555'] },
    { id: 'bbbbbbbb-0000-0000-0000-000000000005', clubId: 'aaaaaaaa-0000-0000-0000-000000000004', authorId: '55555555-5555-5555-5555-555555555555', title: 'ゲーム制作の進捗', body: 'チームで作っているパズルゲームが遊べるようになりました！', activityDate: daysAgoDate(7, now), imageUrl: null, createdAt: daysAgoIso(7, now), likedUserIds: [] },
  ];

  return { profiles, clubs, memberships, events, posts };
}
