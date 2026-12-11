import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { DEFAULT_MOCK_USER_KEY, MOCK_USERS, type CurrentUser } from './mockUsers';

export type { CurrentUser } from './mockUsers';

/**
 * 「いま誰としてアプリを使っているか」を返す窓口です。
 *
 * 各機能は、認証の仕組み（今はダミーユーザー、将来は大学メール認証）を知らなくてよいように、
 * 必ずこのファイルの getCurrentUser() / useCurrentUser() だけを使ってください。
 * 本番認証に切り替えるときは、このファイルの中身だけを差し替えます。
 *
 * ※ 仕様書では `lib/auth.ts` となっていますが、そのファイル名は匿名投稿機能(PR #3)で
 *   使われているため、衝突を避けて currentUser.ts としています。
 */

const STORAGE_KEY = '@qwitter/mock-user-key';

let currentKey = DEFAULT_MOCK_USER_KEY;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

// アプリ起動時に、前回選んだダミーユーザーを復元する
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

/** 現在のユーザー。未ログイン（ゲスト）なら null。 */
export function getCurrentUser(): CurrentUser | null {
  return findUser(currentKey);
}

/** 画面用。ユーザーが切り替わると、使っている画面が自動で再描画されます。 */
export function useCurrentUser(): CurrentUser | null {
  const key = useSyncExternalStore(subscribe, () => currentKey);
  return findUser(key);
}

/** 【開発用】いま選ばれているダミーユーザーの key。切替メニューで使う。 */
export function useMockUserKey(): string {
  return useSyncExternalStore(subscribe, () => currentKey);
}

/** 【開発用】ダミーユーザーを切り替える。 */
export function setMockUser(key: string) {
  if (!MOCK_USERS.some((u) => u.key === key) || key === currentKey) return;
  currentKey = key;
  emit();
  AsyncStorage.setItem(STORAGE_KEY, key).catch(() => {});
}
