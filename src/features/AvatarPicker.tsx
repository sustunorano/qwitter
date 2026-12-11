import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { AVATAR_PRESETS, type AvatarPresetId } from '../types';

type AvatarPickerProps = {
  value: AvatarPresetId;
  onChange: (value: AvatarPresetId) => void;
};

export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>アイコン</Text>
      <View style={styles.options}>
        {AVATAR_PRESETS.map((avatar) => {
          const selected = avatar.id === value;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`${avatar.id}アイコン`}
              accessibilityState={{ selected }}
              key={avatar.id}
              onPress={() => onChange(avatar.id)}
              style={[styles.avatarButton, selected && styles.selectedAvatar]}
            >
              <View style={[styles.avatar, { backgroundColor: avatar.background }]}>
                <Ionicons name={avatar.icon as never} size={25} color={avatar.color} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  avatarButton: {
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 999,
  },
  selectedAvatar: {
    borderColor: colors.primary,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
