import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * アプリ全体の入口（ルートレイアウト）。
 * 今は「タブ画面」だけを表示します。
 * ログイン画面や詳細画面を増やすときは、ここに <Stack.Screen> を追加します。
 */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
