import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MOCK_USERS } from '@/lib/mockUsers';
import { mockBackend } from './mockBackend';

const memory = new Map<string, string>();
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (k: string) => memory.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      memory.set(k, v);
    },
    removeItem: async (k: string) => {
      memory.delete(k);
    },
  },
}));

const userOf = (key: string) => MOCK_USERS.find((u) => u.key === key)!.user;

describe('mockBackend 一貫動作確認（CRUD・所属・公認・イベント・ブログ）', () => {
  beforeEach(() => {
    memory.clear();
  });

  it('団体の新規作成で作成者が代表(admin)になり、代表は退会できない', async () => {
    const studentC = userOf('student-c');
    const clubId = await mockBackend.createClub(studentC, {
      name: 'テスト囲碁部',
      category: 'culture',
      summary: '初心者歓迎で囲碁を指します',
      description: '毎週活動中',
      schedule: '金曜 17:00',
      location: '伊都キャンパス',
      themeColor: '#7C3AED',
      coverImageUrl: null,
    });

    const club = await mockBackend.getClub(clubId, studentC!.id);
    expect(club?.myRole).toBe('admin');
    expect(club?.memberCount).toBe(1);

    // 代表は退会不可
    await expect(mockBackend.leaveClub(studentC, clubId)).rejects.toThrow();

    // 別ユーザーの即時参加・重複参加禁止・退会
    const studentA = userOf('student-a');
    await mockBackend.joinClub(studentA, clubId);
    await expect(mockBackend.joinClub(studentA, clubId)).rejects.toThrow();
    expect((await mockBackend.getClub(clubId, studentA!.id))?.memberCount).toBe(2);

    await mockBackend.leaveClub(studentA, clubId);
    expect((await mockBackend.getClub(clubId, studentA!.id))?.memberCount).toBe(1);
  });

  it('公認申請→運営管理者による承認・変更・解除ができる', async () => {
    const studentC = userOf('student-c');
    const admin = userOf('system-admin');
    const clubId = await mockBackend.createClub(studentC, {
      name: '新設サークル',
      category: 'volunteer',
      summary: '地域清掃',
      description: null,
      schedule: null,
      location: null,
      themeColor: null,
      coverImageUrl: null,
    });

    await mockBackend.applyForOfficial(studentC, clubId, 'official_circle');
    expect((await mockBackend.getClub(clubId, null))?.verificationRequestStatus).toBe('pending');

    // 一般学生は承認不可
    await expect(mockBackend.reviewOfficial(studentC, clubId, 'approve')).rejects.toThrow();

    // 運営管理者が承認
    await mockBackend.reviewOfficial(admin, clubId, 'approve');
    expect((await mockBackend.getClub(clubId, null))?.officialStatus).toBe('official_circle');

    // 公認種別の変更と解除
    await mockBackend.setOfficialStatus(admin, clubId, 'official_club');
    expect((await mockBackend.getClub(clubId, null))?.officialStatus).toBe('official_club');

    await mockBackend.reviewOfficial(admin, clubId, 'revoke');
    expect((await mockBackend.getClub(clubId, null))?.officialStatus).toBe('none');
  });

  it('イベント作成・削除、ブログ記事投稿・いいねトグル・削除ができる', async () => {
    const studentA = userOf('student-a'); // 九大軽音楽部の代表
    const studentC = userOf('student-c'); // 未所属
    const clubId = 'aaaaaaaa-0000-0000-0000-000000000001';

    // 未所属ユーザーはイベント登録不可
    await expect(
      mockBackend.createEvent(studentC, clubId, {
        title: '勝手な予定',
        eventDate: '2026-05-01',
        startTime: null,
        endTime: null,
        location: null,
        eventType: 'other',
        description: null,
      }),
    ).rejects.toThrow();

    await mockBackend.createEvent(studentA, clubId, {
      title: '夏ライブ',
      eventDate: '2026-07-20',
      startTime: '18:00',
      endTime: '20:00',
      location: '学生会館',
      eventType: 'match',
      description: '夏の本番ライブ',
    });
    const events = await mockBackend.listClubEvents(clubId);
    const createdEvent = events.find((e) => e.title === '夏ライブ');
    expect(createdEvent).toBeDefined();
    await mockBackend.deleteEvent(studentA, createdEvent!);

    // ブログ投稿＆未所属学生からのいいねトグル
    await mockBackend.createBlogPost(studentA, clubId, {
      title: '練習レポート',
      body: '新曲の合わせ練習をしました！',
      activityDate: '2026-07-10',
      imageUrl: 'data:image/png;base64,iVBORw0KGgo=',
    });
    const posts = await mockBackend.listBlogPosts(studentC!.id, { clubId });
    const post = posts.find((p) => p.title === '練習レポート')!;
    expect(post.likeCount).toBe(0);

    await mockBackend.setBlogPostLike(studentC, post.id, true);
    const liked = await mockBackend.getBlogPost(post.id, studentC!.id);
    expect(liked?.likeCount).toBe(1);
    expect(liked?.likedByMe).toBe(true);

    await mockBackend.setBlogPostLike(studentC, post.id, false);
    expect((await mockBackend.getBlogPost(post.id, studentC!.id))?.likeCount).toBe(0);

    await mockBackend.deleteBlogPost(studentA, post);
    expect(await mockBackend.getBlogPost(post.id, null)).toBeNull();
  });
});
