import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { throwIfError, toError } from '@/lib/supabaseError';
import type { CurrentUser } from '@/lib/mockUsers';

import {
  availableReviewActions,
  canApplyForOfficial,
  canCreateClub,
  canJoin,
  canLeave,
  canManageClub,
  canReviewOfficial,
  type OfficialReviewAction,
} from './permissions';
import type {
  Club,
  ClubCategory,
  ClubListItem,
  ClubMember,
  MemberRole,
  MyRole,
  OfficialStatus,
  RequestableOfficialType,
  VerificationStatus,
} from './types';
import type { ClubInput } from './validation';

/** DB(clubsテーブル)1行ぶんの形。supabase/migrations/…_clubs_schema.sql と対応。 */
type ClubRow = {
  id: string;
  name: string;
  category: ClubCategory;
  summary: string;
  description: string | null;
  schedule: string | null;
  location: string | null;
  cover_image_url: string | null;
  theme_color: string | null;
  official_status: OfficialStatus;
  verification_request_type: RequestableOfficialType | null;
  verification_request_status: VerificationStatus;
  created_by: string;
  created_at: string;
};

export function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabaseが未設定です。');
  }
}

export function rowToClub(row: ClubRow): Club {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    summary: row.summary,
    description: row.description,
    schedule: row.schedule,
    location: row.location,
    coverImageUrl: row.cover_image_url,
    themeColor: row.theme_color,
    officialStatus: row.official_status,
    verificationRequestType: row.verification_request_type,
    verificationRequestStatus: row.verification_request_status,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

type ClubRowWithCount = ClubRow & { club_memberships: { count: number }[] };

/** 指定ユーザーの「団体ID → 役割」の対応表。ゲストなら空。 */
async function fetchMyRoles(userId: string | null): Promise<Map<string, MemberRole>> {
  const roles = new Map<string, MemberRole>();
  if (!userId) return roles;
  const { data, error } = await supabase
    .from('club_memberships')
    .select('club_id, role')
    .eq('user_id', userId)
    .overrideTypes<{ club_id: string; role: MemberRole }[], { merge: false }>();
  if (error) throw toError(error);
  for (const row of data) roles.set(row.club_id, row.role);
  return roles;
}

/** 自分が所属している団体のIDの集合（カレンダーの「自分の所属団体のみ」用）。 */
export async function listMyClubIds(userId: string | null): Promise<Set<string>> {
  assertConfigured();
  return new Set((await fetchMyRoles(userId)).keys());
}

/** 一覧用：全団体 + 所属人数 + 自分の所属状態。新しい順。 */
export async function listClubs(userId: string | null): Promise<ClubListItem[]> {
  assertConfigured();
  const [{ data, error }, roles] = await Promise.all([
    supabase
      .from('clubs')
      .select('*, club_memberships(count)')
      .order('created_at', { ascending: false })
      .overrideTypes<ClubRowWithCount[], { merge: false }>(),
    fetchMyRoles(userId),
  ]);
  if (error) throw toError(error);
  return data.map((row) => ({
    ...rowToClub(row),
    memberCount: row.club_memberships[0]?.count ?? 0,
    myRole: roles.get(row.id) ?? 'none',
  }));
}

/** 詳細用：1団体。存在しなければ null。 */
export async function getClub(clubId: string, userId: string | null): Promise<ClubListItem | null> {
  assertConfigured();
  const [{ data, error }, roles] = await Promise.all([
    supabase
      .from('clubs')
      .select('*, club_memberships(count)')
      .eq('id', clubId)
      .limit(1)
      .overrideTypes<ClubRowWithCount[], { merge: false }>(),
    fetchMyRoles(userId),
  ]);
  if (error) throw toError(error);
  const row = data[0];
  if (!row) return null;
  return {
    ...rowToClub(row),
    memberCount: row.club_memberships[0]?.count ?? 0,
    myRole: roles.get(row.id) ?? 'none',
  };
}

/** その人のその団体での役割。 */
export async function getMyRole(clubId: string, userId: string | null): Promise<MyRole> {
  if (!userId) return 'none';
  const { data, error } = await supabase
    .from('club_memberships')
    .select('role')
    .eq('club_id', clubId)
    .eq('user_id', userId)
    .maybeSingle()
    .overrideTypes<{ role: MemberRole }, { merge: false }>();
  if (error) throw toError(error);
  return data?.role ?? 'none';
}

/** メンバー一覧。代表が先頭、あとは参加が早い順。 */
export async function listMembers(clubId: string): Promise<ClubMember[]> {
  assertConfigured();
  const { data, error } = await supabase
    .from('club_memberships')
    .select('user_id, role, joined_at, profiles(name, faculty, grade)')
    .eq('club_id', clubId)
    .order('joined_at', { ascending: true })
    .overrideTypes<
      {
        user_id: string;
        role: MemberRole;
        joined_at: string;
        profiles: { name: string; faculty: string | null; grade: string | null } | null;
      }[],
      { merge: false }
    >();
  if (error) throw toError(error);
  const members = data.map((row) => ({
    userId: row.user_id,
    name: row.profiles?.name ?? '（不明なユーザー）',
    faculty: row.profiles?.faculty ?? null,
    grade: row.profiles?.grade ?? null,
    role: row.role,
    joinedAt: row.joined_at,
  }));
  return members.sort((a, b) => Number(b.role === 'admin') - Number(a.role === 'admin'));
}

function toColumns(input: ClubInput) {
  return {
    name: input.name,
    category: input.category,
    summary: input.summary,
    description: input.description,
    schedule: input.schedule,
    location: input.location,
    cover_image_url: input.coverImageUrl,
    theme_color: input.themeColor,
  };
}

function requireUser(user: CurrentUser | null): CurrentUser {
  if (!user) throw new Error('この操作にはログインが必要です。');
  return user;
}

function forbid(message = 'この操作を行う権限がありません。'): never {
  throw new Error(message);
}

/** 団体を作る。作成者を代表(admin)として club_memberships に自動登録し、団体IDを返す。 */
export async function createClub(user: CurrentUser | null, input: ClubInput): Promise<string> {
  assertConfigured();
  if (!canCreateClub(user)) forbid('団体を作るにはログインが必要です。');
  const current = requireUser(user);
  const { data, error } = await supabase
    .from('clubs')
    .insert({ ...toColumns(input), created_by: current.id })
    .select('id')
    .single()
    .overrideTypes<{ id: string }, { merge: false }>();
  if (error) throw toError(error);
  // DBトリガーでも登録されるが、トリガー未適用の環境でも確実に入るよう upsert する
  throwIfError(
    await supabase
      .from('club_memberships')
      .upsert(
        { club_id: data.id, user_id: current.id, role: 'admin' },
        { onConflict: 'club_id,user_id' },
      ),
  );
  return data.id;
}

export async function updateClub(
  user: CurrentUser | null,
  clubId: string,
  input: ClubInput,
): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!canManageClub(user, role)) forbid('団体情報を編集できるのは代表だけです。');
  throwIfError(await supabase.from('clubs').update(toColumns(input)).eq('id', clubId));
}

export async function deleteClub(user: CurrentUser | null, clubId: string): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!canManageClub(user, role)) forbid('団体を削除できるのは代表だけです。');
  throwIfError(await supabase.from('clubs').delete().eq('id', clubId));
}

/** 所属する（承認なしで即参加）。重複所属はアプリ側とDB一意制約の双方で防ぐ。 */
export async function joinClub(user: CurrentUser | null, clubId: string): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!canJoin(user, role)) forbid(role !== 'none' ? 'すでに所属しています。' : undefined);
  throwIfError(
    await supabase
      .from('club_memberships')
      .insert({ club_id: clubId, user_id: requireUser(user).id, role: 'member' }),
  );
}

/** 退会する。代表は退会できない（role = 'member' の行だけを消す）。 */
export async function leaveClub(user: CurrentUser | null, clubId: string): Promise<void> {
  assertConfigured();
  const role = await getMyRole(clubId, user?.id ?? null);
  if (!canLeave(user, role)) {
    forbid(role === 'admin' ? '代表は退会できません。団体を削除してください。' : undefined);
  }
  throwIfError(
    await supabase
      .from('club_memberships')
      .delete()
      .eq('club_id', clubId)
      .eq('user_id', requireUser(user).id)
      .eq('role', 'member'),
  );
}

const STALE = '状態が変わっていました。画面を更新してもう一度お試しください。';

/** 公認申請（代表が、公認部活／公認サークルを選んで送る）。 */
export async function applyForOfficial(
  user: CurrentUser | null,
  clubId: string,
  type: RequestableOfficialType,
): Promise<void> {
  assertConfigured();
  const [role, club] = await Promise.all([
    getMyRole(clubId, user?.id ?? null),
    getClub(clubId, null),
  ]);
  if (!club) throw new Error('団体が見つかりません。');
  if (!canApplyForOfficial(user, role, club)) forbid('現在は公認申請できません。');
  const { data, error } = await supabase
    .from('clubs')
    .update({ verification_request_type: type, verification_request_status: 'pending' })
    .eq('id', clubId)
    .eq('official_status', 'none')
    .neq('verification_request_status', 'pending')
    .select('id');
  if (error) throw toError(error);
  if (!data?.length) throw new Error(STALE);
}

/** 運営管理者による審査：承認（バッジ付与）／却下／公認解除。 */
export async function reviewOfficial(
  user: CurrentUser | null,
  clubId: string,
  action: OfficialReviewAction,
): Promise<void> {
  assertConfigured();
  if (!canReviewOfficial(user)) forbid('公認の審査ができるのは運営管理者だけです。');
  const club = await getClub(clubId, null);
  if (!club) throw new Error('団体が見つかりません。');
  if (!availableReviewActions(club).includes(action)) throw new Error(STALE);

  let patch: Record<string, string | null>;
  if (action === 'approve') {
    if (!club.verificationRequestType) throw new Error(STALE);
    patch = {
      official_status: club.verificationRequestType,
      verification_request_status: 'approved',
    };
  } else if (action === 'reject') {
    patch = { verification_request_status: 'rejected' };
  } else {
    patch = {
      official_status: 'none',
      verification_request_status: 'none',
      verification_request_type: null,
    };
  }

  let query = supabase.from('clubs').update(patch).eq('id', clubId);
  query =
    action === 'revoke'
      ? query.eq('official_status', club.officialStatus)
      : query.eq('verification_request_status', 'pending');
  const { data, error } = await query.select('id');
  if (error) throw toError(error);
  if (!data?.length) throw new Error(STALE);
}

/** 運営管理者による公認ステータスの直接変更・付与・解除。 */
export async function setOfficialStatus(
  user: CurrentUser | null,
  clubId: string,
  status: OfficialStatus,
): Promise<void> {
  assertConfigured();
  if (!canReviewOfficial(user)) forbid('公認ステータスを変更できるのは運営管理者だけです。');
  const patch =
    status === 'none'
      ? {
          official_status: 'none',
          verification_request_status: 'none',
          verification_request_type: null,
        }
      : {
          official_status: status,
          verification_request_status: 'approved',
          verification_request_type: status,
        };
  throwIfError(await supabase.from('clubs').update(patch).eq('id', clubId));
}
