import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { setMockUser, useCurrentUser, useMockUserKey } from '@/lib/auth';
import { MOCK_USERS } from '@/lib/mockUsers';

/**
 * 【開発用】ダミーユーザーをワンクリックで切り替えるボタン（ヘッダー右上に表示）。
 * 本番の認証ができたら、このコンポーネントごと取り除きます。
 */
export function DevUserSwitcher() {
  const [open, setOpen] = useState(false);
  const user = useCurrentUser();
  const selectedKey = useMockUserKey();

  return (
    <>
      <Pressable
        style={styles.chip}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="ユーザーを切り替える（開発用）"
      >
        <Ionicons name="person-circle-outline" size={18} color={colors.primary} />
        <Text style={styles.chipText} numberOfLines={1}>
          {user ? (user.isSystemAdmin ? '運営管理者' : user.name.replace(/\s+/g, '')) : 'ゲスト'}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.primary} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>ユーザー切替（開発用）</Text>
            <Text style={styles.sheetNote}>
              本番では大学メール認証に置き換わります。ここで選んだ人として操作できます。
            </Text>
            {MOCK_USERS.map((option) => {
              const selected = option.key === selectedKey;
              return (
                <Pressable
                  key={option.key}
                  style={[styles.option, selected && styles.optionSelected]}
                  onPress={() => {
                    setMockUser(option.key);
                    setOpen(false);
                  }}
                  accessibilityRole="button"
                >
                  <View style={styles.optionBody}>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                    <Text style={styles.optionDesc}>{option.description}</Text>
                  </View>
                  {selected ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: 132,
    marginRight: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  chipText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700', flexShrink: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sheetTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  sheetNote: { color: colors.textSub, fontSize: fontSize.sm, marginBottom: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optionBody: { flex: 1 },
  optionLabel: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  optionDesc: { color: colors.textSub, fontSize: fontSize.sm },
});
