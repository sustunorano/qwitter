import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import {
  DEFAULT_MOCK_USER_KEY,
  MOCK_USERS,
  type CurrentUser,
  type MockUserOption,
} from './mockUsers';

export { MOCK_USERS, DEFAULT_MOCK_USER_KEY, type CurrentUser, type MockUserOption };

/**
 * 認証の窓口ファイル（仕様書「3. 認証の扱い」の lib/auth.ts）。
 *
 * 画面やAPIは、認証の仕組み（今はダミーユーザー切替、本番では @s.kyushu-u.ac.jp メール認証）を
 * 直接意識しなくてよいよう、必ずこのファイルの getCurrentUser() / useCurrentUser() を使います。
 * 本番認証へ移行するときは、このファイルの中身だけを Supabase Auth に差し替えます。
 */

const STORAGE_KEY = '@qwitter/mock-user-key';

let currentKey = DEFAULT_MOCK_USER_KEY;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

// アプリ起動時に、前回選んでいたダミーユーザーを復元する
AsyncStorage.getItem(STORAGE_KEY)
  .then((saved) => {
    if (saved && MOCK_USERS.some((u) => u.key === saved) && saved !== currentKey) {
      currentKey = saved;
      emit();
    }
  })
  .catch(() => {});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function findUser(key: string): CurrentUser | null {
  return MOCK_USERS.find((u) => u.key === key)?.user ?? null;
}

/** 現在ログイン中のユーザー情報を返す。未ログイン（ゲスト）なら null。 */
export function getCurrentUser(): CurrentUser | null {
  return findUser(currentKey);
}

/** Reactコンポーネント用フック。ユーザーを切り替えると画面が自動で再描画される。 */
export function useCurrentUser(): CurrentUser | null {
  const key = useSyncExternalStore(subscribe, () => currentKey, () => DEFAULT_MOCK_USER_KEY);
  return findUser(key);
}

/** 【開発用】現在選択されているダミーユーザーの key を返す。 */
export function useMockUserKey(): string {
  return useSyncExternalStore(subscribe, () => currentKey, () => DEFAULT_MOCK_USER_KEY);
}

/** 【開発用】ダミーユーザーを切り替える。 */
export function setMockUser(key: string): void {
  if (!MOCK_USERS.some((u) => u.key === key) || key === currentKey) return;
  currentKey = key;
  emit();
  AsyncStorage.setItem(STORAGE_KEY, key).catch(() => {});
}
