import { Stack } from 'expo-router';

import { DevUserSwitcher } from '@/components/DevUserSwitcher';
import { colors } from '@/constants/theme';

/**
 * ④ 部活・サークル機能の画面グループ。
 *   /clubs              団体一覧・検索・絞り込み
 *   /clubs/new          新規サークル作成
 *   /clubs/[id]         団体詳細（概要・メンバー／イベント・カレンダー／活動ブログ）
 *   /clubs/[id]/edit    団体情報の編集
 *   /clubs/calendar     全体イベントカレンダー
 *   /clubs/posts        全団体の最新活動ブログ
 * ヘッダー右上に開発用ダミーユーザー切替UI（DevUserSwitcher）を表示します。
 */
export default function ClubsLayout() {
  return (
    <Stack
      screenOptions={{
        headerRight: () => <DevUserSwitcher />,
        headerTitleAlign: 'left',
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontSize: 16, fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: '部活・サークル' }} />
      <Stack.Screen name="new" options={{ title: '団体を作成' }} />
      <Stack.Screen name="calendar" options={{ title: 'イベントカレンダー' }} />
      <Stack.Screen name="posts" options={{ title: '最新活動ブログ' }} />
      <Stack.Screen name="[id]/index" options={{ title: '団体詳細' }} />
      <Stack.Screen name="[id]/edit" options={{ title: '団体情報を編集' }} />
    </Stack>
  );
}
