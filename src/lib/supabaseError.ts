/** Supabase のエラーを、画面に出せる日本語メッセージつきの Error に変える。 */
export function toError(error: { message: string; code?: string }): Error {
  if (error.code === '23505') return new Error('すでに登録されています。');
  if (error.code === '23503') return new Error('関連するデータが見つかりません。画面を更新してください。');
  if (error.code === '23514') return new Error('入力内容が条件を満たしていません。');
  if (/failed to fetch|network request failed/i.test(error.message)) {
    return new Error('サーバーに接続できません。通信環境とSupabaseの設定(.env)を確認してください。');
  }
  return new Error(error.message);
}

/** { error } が入っていたら例外を投げる。 */
export function throwIfError(result: { error: { message: string; code?: string } | null }): void {
  if (result.error) throw toError(result.error);
}
