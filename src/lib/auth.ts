import { supabase } from './supabase';

let pending: Promise<string> | null = null;

/**
 * 「ログインなしで使える」ようにするための仕組み。
 * アプリを初めて開いたとき、Supabase に「匿名ユーザー」を自動で作ってもらい、そのIDを返します。
 * 2回目以降は端末に保存されたログイン状態を再利用するので、同じ人として扱われます。
 * （本物のログイン機能を作るときは、ここを差し替えます）
 *
 * ※ Supabase側で「Anonymous sign-ins」を有効にしておく必要があります（docs/03-supabase-setup.md）。
 */
export function ensureSignedIn(): Promise<string> {
  if (!pending) {
    pending = (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) return sessionData.session.user.id;

      const { data, error } = await supabase.auth.signInAnonymously();
      if (error || !data.user) {
        throw new Error(
          `匿名ログインに失敗しました。SupabaseでAnonymous sign-insが有効か確認してください。(${error?.message ?? 'unknown'})`,
        );
      }
      return data.user.id;
    })().catch((e) => {
      pending = null; // 失敗したら次回やり直せるようにする
      throw e;
    });
  }
  return pending;
}
