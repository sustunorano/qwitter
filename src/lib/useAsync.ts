import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

type Result<T> = { fn: unknown; count: number; data?: T; error?: Error };

/**
 * 「データを読み込んで表示する」画面のための部品。
 *   const { data, loading, error, reload } = useAsync(load);
 * - fn は useCallback で作った関数を渡す（中身が変わると自動で読み込み直す）
 * - 画面に戻ってきたとき（別画面で何かを変更したあと）も自動で読み込み直す
 * - loading は「最初の読み込み中」だけでなく、再読み込み中も true
 */
export function useAsync<T>(fn: () => Promise<T>) {
  const [count, setCount] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const firstFocus = useRef(true);

  useEffect(() => {
    let cancelled = false;
    fn()
      .then((data) => {
        if (!cancelled) setResult({ fn, count, data });
      })
      .catch((e: unknown) => {
        if (!cancelled) setResult({ fn, count, error: e instanceof Error ? e : new Error(String(e)) });
      });
    return () => {
      cancelled = true;
    };
  }, [fn, count]);

  // 他の画面から戻ってきたら読み直す（最初の表示では読み直さない）
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      setCount((c) => c + 1);
    }, []),
  );

  const reload = useCallback(() => setCount((c) => c + 1), []);
  const settled = result !== null && result.fn === fn && result.count === count;

  return {
    data: result?.data,
    // 読み込みに失敗した場合、古いデータは出さずエラーを優先する
    error: settled ? result?.error : undefined,
    loading: !settled,
    reload,
  };
}
