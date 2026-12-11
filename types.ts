export const UNIVERSITY_EMAIL_DOMAIN = '@s.kyushu-u.ac.jp';

export const GRADE_OPTIONS = [
  '1年',
  '2年',
  '3年',
  '4年',
  '修士（M1/M2）',
  '博士',
  'その他',
] as const;

export type Grade = (typeof GRADE_OPTIONS)[number];

export const FACULTY_OPTIONS = [
  '未回答',
  '共創学部',
  '文学部',
  '教育学部',
  '法学部',
  '経済学部',
  '理学部',
  '医学部',
  '歯学部',
  '薬学部',
  '工学部',
  '芸術工学部',
  '農学部',
] as const;

export type Faculty = (typeof FACULTY_OPTIONS)[number];

export const GENDER_OPTIONS = ['回答しない', '男性', '女性', 'その他'] as const;

export type Gender = (typeof GENDER_OPTIONS)[number];

export const AVATAR_PRESETS = [
  { id: 'blue', icon: 'person-circle', color: '#2563EB', background: '#DBEAFE' },
  { id: 'green', icon: 'leaf', color: '#15803D', background: '#DCFCE7' },
  { id: 'orange', icon: 'sunny', color: '#C2410C', background: '#FFEDD5' },
  { id: 'purple', icon: 'planet', color: '#7E22CE', background: '#F3E8FF' },
  { id: 'pink', icon: 'heart-circle', color: '#BE185D', background: '#FCE7F3' },
  { id: 'teal', icon: 'fish', color: '#0F766E', background: '#CCFBF1' },
  { id: 'yellow', icon: 'star', color: '#A16207', background: '#FEF9C3' },
  { id: 'slate', icon: 'moon', color: '#334155', background: '#E2E8F0' },
  { id: 'red', icon: 'flame', color: '#B91C1C', background: '#FEE2E2' },
  { id: 'cyan', icon: 'cloud', color: '#0E7490', background: '#CFFAFE' },
] as const;

export type AvatarPresetId = (typeof AVATAR_PRESETS)[number]['id'];

export type SignUpProfile = {
  email: string;
  avatarId: AvatarPresetId;
  accountName: string;
  grade: Grade;
  faculty: Faculty;
  gender: Gender;
  termsAcceptedAt: string;
};

export type AuthServiceResult = {
  success: boolean;
  message?: string;
};
