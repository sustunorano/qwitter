import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { colors } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/**
 * 画面下のタブバーの設定ファイル。
 * タブを増やしたいときは、同じフォルダに画面ファイルを作り、ここに <Tabs.Screen> を追加します。
 * name は「ファイル名（拡張子なし）」と一致させてください。
 */
const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: '投稿', icon: 'chatbubbles-outline' },
  { name: 'trade', title: '交換', icon: 'swap-horizontal-outline' },
  { name: 'community', title: 'コミュニティ', icon: 'people-outline' },
  { name: 'circles', title: 'サークル', icon: 'megaphone-outline' },
  { name: 'events', title: 'お出かけ', icon: 'walk-outline' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerTitleAlign: 'center',
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={tab.icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
