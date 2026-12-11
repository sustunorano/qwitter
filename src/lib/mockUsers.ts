/**
 * 【開発用】ダミーユーザーの一覧。
 * id は supabase/seed.sql に入っているプロフィールのIDと同じです（変更するときは両方そろえること）。
 * 本番の認証ができたら、このファイルは不要になります。
 */

/** ログイン中のユーザー情報。各機能はこの形だけを見て動きます（認証方法には依存しない）。 */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  faculty: string | null;
  grade: string | null;
  isSystemAdmin: boolean;
};

export type MockUserOption = {
  key: string; // 保存・選択用の識別子
  label: string; // 切替メニューに出す名前
  description: string; // どんな役割か
  user: CurrentUser | null; // null = 未ログイン（ゲスト）
};

export const MOCK_USERS: MockUserOption[] = [
  {
    key: 'student-a',
    label: '学生A（山田）',
    description: '軽音楽部の代表',
    user: {
      id: '11111111-1111-1111-1111-111111111111',
      name: '山田 太郎',
      email: 'taro.yamada@s.kyushu-u.ac.jp',
      faculty: '工学部',
      grade: '2年',
      isSystemAdmin: false,
    },
  },
  {
    key: 'student-b',
    label: '学生B（佐藤）',
    description: 'HANDの代表／軽音楽部の一般メンバー',
    user: {
      id: '22222222-2222-2222-2222-222222222222',
      name: '佐藤 花子',
      email: 'hanako.sato@s.kyushu-u.ac.jp',
      faculty: '文学部',
      grade: '3年',
      isSystemAdmin: false,
    },
  },
  {
    key: 'student-c',
    label: '学生C（鈴木）',
    description: 'どの団体にも未所属',
    user: {
      id: '33333333-3333-3333-3333-333333333333',
      name: '鈴木 次郎',
      email: 'jiro.suzuki@s.kyushu-u.ac.jp',
      faculty: '経済学部',
      grade: '1年',
      isSystemAdmin: false,
    },
  },
  {
    key: 'system-admin',
    label: '運営管理者',
    description: '公認バッジの審査・付与ができる',
    user: {
      id: '99999999-9999-9999-9999-999999999999',
      name: '運営 管理者',
      email: 'admin@s.kyushu-u.ac.jp',
      faculty: '事務局',
      grade: null,
      isSystemAdmin: true,
    },
  },
  {
    key: 'guest',
    label: '未ログイン（ゲスト）',
    description: '閲覧だけできる',
    user: null,
  },
];

export const DEFAULT_MOCK_USER_KEY = 'student-a';
