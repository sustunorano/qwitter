import type { CurrentUser } from '@/lib/mockUsers';
import type { ClubListItem, MyRole, OfficialStatus, VerificationStatus } from './types';

/**
 * 権限のルールを1か所にまとめたファイルです（仕様書「5. 権限マトリクス」）。
 * 画面は「ボタンを出すか」をここで判断し、API層も実行前にここでチェックします。
 * 本番認証に切り替えたら、同じルールをDB側(RLS)にも書いて二重に守ります。
 *
 * role は「その団体での自分の立場」。user が null なら未ログイン（ゲスト）。
 */

const isMemberRole = (role: MyRole) => role === 'admin' || role === 'member';

/** 新規サークル作成 */
export function canCreateClub(user: CurrentUser | null): boolean {
  return user !== null;
}

/** 「所属する」ボタンを出せるか（未所属のログイン済みユーザー） */
export function canJoin(user: CurrentUser | null, role: MyRole): boolean {
  return user !== null && role === 'none';
}

/** 「退会する」ボタンを出せるか（一般メンバーのみ。代表は退会不可） */
export function canLeave(user: CurrentUser | null, role: MyRole): boolean {
  return user !== null && role === 'member';
}

/** 団体情報の編集・削除・公認申請（団体代表と運営管理者） */
export function canManageClub(user: CurrentUser | null, role: MyRole): boolean {
  return user !== null && (role === 'admin' || user.isSystemAdmin);
}

/** イベント登録・削除、ブログ投稿（所属メンバー、代表、運営管理者） */
export function canContribute(user: CurrentUser | null, role: MyRole): boolean {
  return user !== null && (isMemberRole(role) || user.isSystemAdmin);
}

/** ブログ記事の削除：書いた本人、その団体の代表、運営管理者 */
export function canDeleteContent(
  user: CurrentUser | null,
  role: MyRole,
  authorId: string,
): boolean {
  return user !== null && (user.id === authorId || role === 'admin' || user.isSystemAdmin);
}

/** ブログへのいいね */
export function canLike(user: CurrentUser | null): boolean {
  return user !== null;
}

/**
 * 公認申請ボタン。代表（または運営）で、まだ公認でなく、審査中でもないとき。
 * 却下されたあとは再申請できる。
 */
export function canApplyForOfficial(
  user: CurrentUser | null,
  role: MyRole,
  club: Pick<ClubListItem, 'officialStatus' | 'verificationRequestStatus'>,
): boolean {
  return (
    canManageClub(user, role) &&
    club.officialStatus === 'none' &&
    club.verificationRequestStatus !== 'pending'
  );
}

/** 公認の承認・変更・解除（運営管理者のみ） */
export function canReviewOfficial(user: CurrentUser | null): boolean {
  return user !== null && user.isSystemAdmin;
}

export type OfficialReviewAction = 'approve' | 'reject' | 'revoke';

/** いまの状態で、運営管理者が実行できる審査操作。 */
export function availableReviewActions(club: {
  officialStatus: OfficialStatus;
  verificationRequestStatus: VerificationStatus;
}): OfficialReviewAction[] {
  if (club.verificationRequestStatus === 'pending') return ['approve', 'reject'];
  if (club.officialStatus !== 'none') return ['revoke'];
  return [];
}
