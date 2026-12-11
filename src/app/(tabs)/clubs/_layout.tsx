import { Stack } from 'expo-router';

import { DevUserSwitcher } from '@/components/DevUserSwitcher';
import { colors } from '@/constants/theme';

/**
 * ④ サークル機能の画面グループ（このフォルダの中だけで画面が積み重なる）。
 *   /clubs              一覧
 *   /clubs/new          団体の作成
 *   /clubs/[id]         団体の詳細
 *   /clubs/calendar     イベントカレンダー
 *   /clubs/posts        最新の活動ブログ
 * 右上の「ユーザー切替」は開発用です（認証ができたら外します）。
 */
export default function ClubsLayout() {
  return (
    <Stack
      screenOptions={{
        headerRight: () => <DevUserSwitcher />,
        headerTitleAlign: 'center',
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'サークル' }} />
    </Stack>
  );
}
