import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CurrentUser } from '@/lib/mockUsers';
import {
  availableReviewActions,
  canApplyForOfficial,
  canContribute,
  canCreateClub,
  canDeleteContent,
  canJoin,
  canLeave,
  canLike,
  canManageClub,
  canReviewOfficial,
  type OfficialReviewAction,
} from './permissions';
import { createInitialSeedData, type MockStoreData } from './seedData';
import type {
  CalendarEvent,
  ClubEvent,
  ClubListItem,
  ClubMember,
  ClubPost,
  MyRole,
  OfficialStatus,
  RequestableOfficialType,
} from './types';
import type { BlogPostInput, ClubInput, EventInput } from './validation';

/**
 * `.env` 未設定のときに使われるローカルモック実装（AsyncStorage保存）。
 * Supabase版と同じ権限チェック・同じ入出力を行うため、画面側のコードは一切変わりません。
 */

const STORAGE_KEY = '@qwitter/clubs-mock/v1';
let cache: MockStoreData | null = null;

async function readStore(): Promise<MockStoreData> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockStoreData;
      if (parsed && Array.isArray(parsed.clubs)) {
        cache = parsed;
        return parsed;
      }
    }
  } catch {
    // 壊れたデータがあれば初期データから作り直す
  }
  cache = createInitialSeedData();
  await writeStore(cache);
  return cache;
}

async function writeStore(next: MockStoreData): Promise<void> {
  cache = next;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function roleOf(store: MockStoreData, clubId: string, userId: string | null): MyRole {
  if (!userId) return 'none';
  return store.memberships.find((m) => m.clubId === clubId && m.userId === userId)?.role ?? 'none';
}

export const mockBackend = {
  async listMyClubIds(userId: string | null): Promise<Set<string>> {
    if (!userId) return new Set();
    const store = await readStore();
    return new Set(store.memberships.filter((m) => m.userId === userId).map((m) => m.clubId));
  },

  async listClubs(userId: string | null): Promise<ClubListItem[]> {
    const store = await readStore();
    return [...store.clubs]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((club) => ({
        ...club,
        memberCount: store.memberships.filter((m) => m.clubId === club.id).length,
        myRole: roleOf(store, club.id, userId),
      }));
  },

  async getClub(clubId: string, userId: string | null): Promise<ClubListItem | null> {
    const store = await readStore();
    const club = store.clubs.find((c) => c.id === clubId);
    if (!club) return null;
    return {
      ...club,
      memberCount: store.memberships.filter((m) => m.clubId === clubId).length,
      myRole: roleOf(store, clubId, userId),
    };
  },

  async listMembers(clubId: string): Promise<ClubMember[]> {
    const store = await readStore();
    return store.memberships
      .filter((m) => m.clubId === clubId)
      .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt))
      .map((m) => {
        const profile = store.profiles.find((p) => p.id === m.userId);
        return {
          userId: m.userId,
          name: profile?.name ?? '（不明なユーザー）',
          faculty: profile?.faculty ?? null,
          grade: profile?.grade ?? null,
          role: m.role,
          joinedAt: m.joinedAt,
        };
      })
      .sort((a, b) => Number(b.role === 'admin') - Number(a.role === 'admin'));
  },

  async createClub(user: CurrentUser | null, input: ClubInput): Promise<string> {
    if (!user || !canCreateClub(user)) throw new Error('団体を作るにはログインが必要です。');
    const store = await readStore();
    const now = new Date().toISOString();
    const id = uid('club');
    const club = {
      id,
      name: input.name,
      category: input.category,
      summary: input.summary,
      description: input.description,
      schedule: input.schedule,
      location: input.location,
      coverImageUrl: input.coverImageUrl,
      themeColor: input.themeColor,
      officialStatus: 'none' as const,
      verificationRequestType: null,
      verificationRequestStatus: 'none' as const,
      createdBy: user.id,
      createdAt: now,
    };
    await writeStore({
      ...store,
      clubs: [club, ...store.clubs],
      memberships: [...store.memberships, { clubId: id, userId: user.id, role: 'admin', joinedAt: now }],
    });
    return id;
  },

  async updateClub(user: CurrentUser | null, clubId: string, input: ClubInput): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!canManageClub(user, role)) throw new Error('団体情報を編集できるのは代表だけです。');
    await writeStore({
      ...store,
      clubs: store.clubs.map((c) => (c.id === clubId ? { ...c, ...input } : c)),
    });
  },

  async deleteClub(user: CurrentUser | null, clubId: string): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!canManageClub(user, role)) throw new Error('団体を削除できるのは代表だけです。');
    await writeStore({
      ...store,
      clubs: store.clubs.filter((c) => c.id !== clubId),
      memberships: store.memberships.filter((m) => m.clubId !== clubId),
      events: store.events.filter((e) => e.clubId !== clubId),
      posts: store.posts.filter((p) => p.clubId !== clubId),
    });
  },

  async joinClub(user: CurrentUser | null, clubId: string): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!user || !canJoin(user, role)) {
      throw new Error(role !== 'none' ? 'すでに所属しています。' : 'この操作にはログインが必要です。');
    }
    await writeStore({
      ...store,
      memberships: [
        ...store.memberships,
        { clubId, userId: user.id, role: 'member', joinedAt: new Date().toISOString() },
      ],
    });
  },

  async leaveClub(user: CurrentUser | null, clubId: string): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!user || !canLeave(user, role)) {
      throw new Error(role === 'admin' ? '代表は退会できません。団体を削除してください。' : '退会できません。');
    }
    await writeStore({
      ...store,
      memberships: store.memberships.filter(
        (m) => !(m.clubId === clubId && m.userId === user.id && m.role === 'member'),
      ),
    });
  },

  async applyForOfficial(
    user: CurrentUser | null,
    clubId: string,
    type: RequestableOfficialType,
  ): Promise<void> {
    const store = await readStore();
    const club = store.clubs.find((c) => c.id === clubId);
    if (!club) throw new Error('団体が見つかりません。');
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!canApplyForOfficial(user, role, club)) throw new Error('現在は公認申請できません。');
    await writeStore({
      ...store,
      clubs: store.clubs.map((c) =>
        c.id === clubId
          ? { ...c, verificationRequestType: type, verificationRequestStatus: 'pending' }
          : c,
      ),
    });
  },

  async reviewOfficial(
    user: CurrentUser | null,
    clubId: string,
    action: OfficialReviewAction,
  ): Promise<void> {
    if (!canReviewOfficial(user)) throw new Error('公認の審査ができるのは運営管理者だけです。');
    const store = await readStore();
    const club = store.clubs.find((c) => c.id === clubId);
    if (!club) throw new Error('団体が見つかりません。');
    if (!availableReviewActions(club).includes(action)) {
      throw new Error('状態が変わっていました。画面を更新してもう一度お試しください。');
    }
    await writeStore({
      ...store,
      clubs: store.clubs.map((c) => {
        if (c.id !== clubId) return c;
        if (action === 'approve' && c.verificationRequestType) {
          return { ...c, officialStatus: c.verificationRequestType, verificationRequestStatus: 'approved' };
        }
        if (action === 'reject') {
          return { ...c, verificationRequestStatus: 'rejected' };
        }
        return { ...c, officialStatus: 'none', verificationRequestStatus: 'none', verificationRequestType: null };
      }),
    });
  },

  async setOfficialStatus(
    user: CurrentUser | null,
    clubId: string,
    status: OfficialStatus,
  ): Promise<void> {
    if (!canReviewOfficial(user)) throw new Error('公認ステータスを変更できるのは運営管理者だけです。');
    const store = await readStore();
    await writeStore({
      ...store,
      clubs: store.clubs.map((c) =>
        c.id === clubId
          ? status === 'none'
            ? { ...c, officialStatus: 'none', verificationRequestStatus: 'none', verificationRequestType: null }
            : { ...c, officialStatus: status, verificationRequestStatus: 'approved', verificationRequestType: status }
          : c,
      ),
    });
  },

  async listClubEvents(clubId: string): Promise<ClubEvent[]> {
    const store = await readStore();
    return store.events
      .filter((e) => e.clubId === clubId)
      .sort((a, b) =>
        a.eventDate === b.eventDate
          ? (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99')
          : a.eventDate.localeCompare(b.eventDate),
      );
  },

  async listCalendarEvents(from: string, to: string): Promise<CalendarEvent[]> {
    const store = await readStore();
    return store.events
      .filter((e) => e.eventDate >= from && e.eventDate <= to)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
      .map((e) => {
        const club = store.clubs.find((c) => c.id === e.clubId);
        return {
          ...e,
          clubName: club?.name ?? '（削除された団体）',
          clubCategory: club?.category ?? 'other',
          clubOfficialStatus: club?.officialStatus ?? 'none',
        };
      });
  },

  async createEvent(user: CurrentUser | null, clubId: string, input: EventInput): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!user || !canContribute(user, role)) {
      throw new Error('イベントを登録できるのは、この団体のメンバーだけです。');
    }
    const event: ClubEvent = {
      id: uid('event'),
      clubId,
      title: input.title,
      eventDate: input.eventDate,
      startTime: input.startTime,
      endTime: input.endTime,
      location: input.location,
      eventType: input.eventType,
      description: input.description,
      createdBy: user.id,
    };
    await writeStore({ ...store, events: [...store.events, event] });
  },

  async deleteEvent(user: CurrentUser | null, event: ClubEvent): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, event.clubId, user?.id ?? null);
    if (!canContribute(user, role)) {
      throw new Error('このイベントを削除する権限がありません。');
    }
    await writeStore({ ...store, events: store.events.filter((e) => e.id !== event.id) });
  },

  async listBlogPosts(
    myUserId: string | null,
    options: { clubId?: string; limit?: number } = {},
  ): Promise<ClubPost[]> {
    const store = await readStore();
    return store.posts
      .filter((p) => !options.clubId || p.clubId === options.clubId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, options.limit ?? 50)
      .map((p) => {
        const club = store.clubs.find((c) => c.id === p.clubId);
        const author = store.profiles.find((u) => u.id === p.authorId);
        return {
          id: p.id,
          clubId: p.clubId,
          clubName: club?.name ?? '（削除された団体）',
          authorId: p.authorId,
          authorName: author?.name ?? '（不明なユーザー）',
          title: p.title,
          body: p.body,
          activityDate: p.activityDate,
          imageUrl: p.imageUrl,
          createdAt: p.createdAt,
          likeCount: p.likedUserIds.length,
          likedByMe: myUserId !== null && p.likedUserIds.includes(myUserId),
        };
      });
  },

  async getBlogPost(postId: string, myUserId: string | null): Promise<ClubPost | null> {
    const all = await this.listBlogPosts(myUserId, { limit: 1000 });
    return all.find((p) => p.id === postId) ?? null;
  },

  async createBlogPost(user: CurrentUser | null, clubId: string, input: BlogPostInput): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, clubId, user?.id ?? null);
    if (!user || !canContribute(user, role)) {
      throw new Error('記事を投稿できるのは、この団体のメンバーだけです。');
    }
    await writeStore({
      ...store,
      posts: [
        {
          id: uid('post'),
          clubId,
          authorId: user.id,
          title: input.title,
          body: input.body,
          activityDate: input.activityDate,
          imageUrl: input.imageUrl,
          createdAt: new Date().toISOString(),
          likedUserIds: [],
        },
        ...store.posts,
      ],
    });
  },

  async deleteBlogPost(user: CurrentUser | null, post: ClubPost): Promise<void> {
    const store = await readStore();
    const role = roleOf(store, post.clubId, user?.id ?? null);
    if (!canDeleteContent(user, role, post.authorId)) {
      throw new Error('この記事を削除する権限がありません。');
    }
    await writeStore({ ...store, posts: store.posts.filter((p) => p.id !== post.id) });
  },

  async setBlogPostLike(user: CurrentUser | null, postId: string, liked: boolean): Promise<void> {
    if (!user || !canLike(user)) throw new Error('いいねするにはログインが必要です。');
    const store = await readStore();
    await writeStore({
      ...store,
      posts: store.posts.map((p) => {
        if (p.id !== postId) return p;
        const set = new Set(p.likedUserIds);
        if (liked) set.add(user.id);
        else set.delete(user.id);
        return { ...p, likedUserIds: [...set] };
      }),
    });
  },
};
