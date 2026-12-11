/** ④ サークル機能の型定義。DBの列名(snake_case)はそのままにせず、アプリ内ではcamelCaseにそろえます。 */

export const CLUB_CATEGORIES = ['sports', 'culture', 'academic', 'volunteer', 'other'] as const;
export type ClubCategory = (typeof CLUB_CATEGORIES)[number];

export const categoryLabel: Record<ClubCategory, string> = {
  sports: '運動系',
  culture: '文化系',
  academic: '学術・研究',
  volunteer: 'ボランティア',
  other: 'その他',
};

/** カテゴリごとの色（カレンダーの色分け、カードのアクセントに使う） */
export const categoryColor: Record<ClubCategory, string> = {
  sports: '#2563EB',
  culture: '#7C3AED',
  academic: '#0891B2',
  volunteer: '#16A34A',
  other: '#6B7280',
};

export type OfficialStatus = 'none' | 'official_club' | 'official_circle';
export type RequestableOfficialType = Exclude<OfficialStatus, 'none'>;
export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export const officialLabel: Record<OfficialStatus, string> = {
  none: '未公認',
  official_club: '大学公認部活',
  official_circle: '大学公認サークル',
};

export const verificationLabel: Record<VerificationStatus, string> = {
  none: '申請なし',
  pending: '審査中',
  approved: '承認済み',
  rejected: '却下',
};

export type MemberRole = 'admin' | 'member';
/** ある人から見た、その団体との関係。'none' は未所属（ゲストも含む）。 */
export type MyRole = MemberRole | 'none';

export type Club = {
  id: string;
  name: string;
  category: ClubCategory;
  summary: string;
  description: string | null;
  schedule: string | null;
  location: string | null;
  coverImageUrl: string | null;
  themeColor: string | null;
  officialStatus: OfficialStatus;
  verificationRequestType: RequestableOfficialType | null;
  verificationRequestStatus: VerificationStatus;
  createdBy: string;
  createdAt: string;
};

/** 一覧用：団体 + 所属人数 + 自分の所属状態 */
export type ClubListItem = Club & { memberCount: number; myRole: MyRole };

export type ClubMember = {
  userId: string;
  name: string;
  faculty: string | null;
  grade: string | null;
  role: MemberRole;
  joinedAt: string;
};

export const EVENT_TYPES = ['welcome', 'practice', 'match', 'social', 'other'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const eventTypeLabel: Record<EventType, string> = {
  welcome: '新歓・体験会',
  practice: '練習・通常活動',
  match: '試合・発表会',
  social: '交流会',
  other: 'その他',
};

export type ClubEvent = {
  id: string;
  clubId: string;
  title: string;
  eventDate: string; // 'YYYY-MM-DD'
  startTime: string | null; // 'HH:MM'
  endTime: string | null;
  location: string | null;
  eventType: EventType;
  description: string | null;
  createdBy: string;
};

/** カレンダー用：イベント + 団体の情報（色分け・絞り込みに使う） */
export type CalendarEvent = ClubEvent & {
  clubName: string;
  clubCategory: ClubCategory;
  clubOfficialStatus: OfficialStatus;
};

export type ClubPost = {
  id: string;
  clubId: string;
  clubName: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  activityDate: string | null;
  imageUrl: string | null;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
};
