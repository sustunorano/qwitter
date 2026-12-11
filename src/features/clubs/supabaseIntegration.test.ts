import { describe, expect, it, vi } from 'vitest';

import { MOCK_USERS } from '@/lib/mockUsers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  createBlogPost,
  deleteBlogPost,
  getBlogPost,
  listBlogPosts,
  setBlogPostLike,
} from './blogApi';
import {
  applyForOfficial,
  createClub,
  deleteClub,
  getClub,
  joinClub,
  leaveClub,
  listClubs,
  listMembers,
  reviewOfficial,
  setOfficialStatus,
  updateClub,
} from './clubsApi';
import { createEvent, deleteEvent, listCalendarEvents, listClubEvents } from './eventsApi';
import { checkImage } from './images';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('react-native-url-polyfill/auto', () => ({}));
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));
vi.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: async () => ({ canceled: true, assets: [] }),
}));

const userOf = (key: string) => MOCK_USERS.find((u) => u.key === key)!.user;

async function isSupabaseReachable(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
  if (!url || url.includes('xxxxxxxxxxxx')) return false;
  try {
    const res = await fetch(`${url}/rest/v1/`, {
      headers: { apikey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '' },
    });
    return res.ok;
  } catch {
    return false;
  }
}

describe('Supabase 実DB・Storage 結合テスト', () => {
  it('シードデータ取得・CRUD・所属・公認審査・イベント・ブログ・Storage画像アップロードがすべて動作する', async (ctx) => {
    if (!(await isSupabaseReachable())) {
      ctx.skip();
      return;
    }

    const studentA = userOf('student-a');
    const studentC = userOf('student-c');
    const admin = userOf('system-admin');

    // 1. シードデータの団体・ブログ一覧取得（PostgREST profiles!author_id 含む）
    const seededClubs = await listClubs(studentA!.id);
    expect(seededClubs.length).toBeGreaterThanOrEqual(6);
    const seededPosts = await listBlogPosts(studentA!.id);
    expect(seededPosts.length).toBeGreaterThanOrEqual(5);

    // 2. 新規団体作成（作成者が自動で admin 登録される）
    const clubId = await createClub(studentC, {
      name: '結合テスト写真同好会',
      category: 'culture',
      summary: 'Supabase結合テスト用の一時団体',
      description: '作成後すぐに自動削除されます',
      schedule: '土曜 14:00',
      location: '伊都キャンパス',
      themeColor: '#0891B2',
      coverImageUrl: null,
    });

    try {
      const created = await getClub(clubId, studentC!.id);
      expect(created?.myRole).toBe('admin');
      expect(created?.memberCount).toBe(1);

      // 3. 基本情報の編集
      await updateClub(studentC, clubId, {
        name: '結合テスト写真同好会（更新）',
        category: 'culture',
        summary: '更新後の紹介文',
        description: '詳細説明',
        schedule: '日曜 14:00',
        location: 'センターゾーン',
        themeColor: '#7C3AED',
        coverImageUrl: null,
      });
      expect((await getClub(clubId, null))?.name).toBe('結合テスト写真同好会（更新）');

      // 4. 所属・メンバー一覧・退会
      await joinClub(studentA, clubId);
      const members = await listMembers(clubId);
      expect(members.length).toBe(2);
      expect(members[0].role).toBe('admin');
      await leaveClub(studentA, clubId);
      expect((await listMembers(clubId)).length).toBe(1);

      // 5. 公認申請・承認・変更・解除
      await applyForOfficial(studentC, clubId, 'official_circle');
      expect((await getClub(clubId, null))?.verificationRequestStatus).toBe('pending');
      await reviewOfficial(admin, clubId, 'approve');
      expect((await getClub(clubId, null))?.officialStatus).toBe('official_circle');
      await setOfficialStatus(admin, clubId, 'official_club');
      expect((await getClub(clubId, null))?.officialStatus).toBe('official_club');
      await reviewOfficial(admin, clubId, 'revoke');
      expect((await getClub(clubId, null))?.officialStatus).toBe('none');

      // 6. イベント作成・全体カレンダー取得・削除
      await createEvent(studentC, clubId, {
        title: 'テスト撮影会',
        eventDate: '2026-06-15',
        startTime: '10:00',
        endTime: '12:00',
        location: '糸島',
        eventType: 'welcome',
        description: 'カメラ不要',
      });
      const clubEvents = await listClubEvents(clubId);
      expect(clubEvents.length).toBe(1);
      const calEvents = await listCalendarEvents('2026-06-01', '2026-06-30');
      expect(calEvents.some((e) => e.id === clubEvents[0].id)).toBe(true);
      await deleteEvent(studentC, clubEvents[0]);
      expect((await listClubEvents(clubId)).length).toBe(0);

      // 7. Storage 画像アップロード＋ブログ投稿・いいね・削除
      const tinyPng = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
      expect(checkImage('image/png', tinyPng.byteLength)).toBeNull();
      expect(checkImage('image/gif', 100)).not.toBeNull();
      const storagePath = `blog/vitest-${Date.now()}.png`;
      const uploadRes = await supabase.storage
        .from('club-images')
        .upload(storagePath, tinyPng, { contentType: 'image/png' });
      expect(uploadRes.error).toBeNull();
      const imageUrl = supabase.storage.from('club-images').getPublicUrl(storagePath)
        .data.publicUrl;

      await createBlogPost(studentC, clubId, {
        title: 'テスト活動ブログ',
        body: '画像URL付きの投稿テストです',
        activityDate: '2026-06-15',
        imageUrl,
      });
      const clubPosts = await listBlogPosts(studentA!.id, { clubId });
      expect(clubPosts.length).toBe(1);
      expect(clubPosts[0].imageUrl).toBe(imageUrl);

      await setBlogPostLike(studentA, clubPosts[0].id, true);
      const liked = await getBlogPost(clubPosts[0].id, studentA!.id);
      expect(liked?.likeCount).toBe(1);
      expect(liked?.likedByMe).toBe(true);

      await setBlogPostLike(studentA, clubPosts[0].id, false);
      expect((await getBlogPost(clubPosts[0].id, studentA!.id))?.likeCount).toBe(0);

      await deleteBlogPost(studentC, clubPosts[0]);
      expect((await listBlogPosts(null, { clubId })).length).toBe(0);
    } finally {
      // 8. テスト団体を削除してシードデータを汚さない
      await deleteClub(studentC, clubId);
    }
  });
});
