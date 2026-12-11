import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

/**
 * 画面の中身を包むスクロール領域。
 * スマホでは画面いっぱい、PCのブラウザでは中央に最大720pxで表示します（レスポンシブ対応）。
 * onRefresh を渡すと「引っ張って更新」ができます。
 */
export function PageScroll({
  children,
  onRefresh,
  refreshing = false,
}: {
  children: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        ) : undefined
      }
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
}

/** FlatList 用：同じ幅制限をかけるための contentContainerStyle。 */
export const pageListStyle = {
  width: '100%',
  maxWidth: 720,
  alignSelf: 'center',
  padding: spacing.lg,
  gap: spacing.md,
  paddingBottom: spacing.xl * 2,
} as const;

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  inner: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
});
