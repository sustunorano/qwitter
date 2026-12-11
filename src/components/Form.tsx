import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';

/** 入力欄1つぶん：ラベル・（必須）印・文字数カウンタ・エラー表示つき。 */
export function TextField({
  label,
  required,
  error,
  value,
  maxLength,
  multiline,
  ...props
}: TextInputProps & { label: string; required?: boolean; error?: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *必須</Text> : null}
      </Text>
      <TextInput
        {...props}
        value={value}
        multiline={multiline}
        placeholderTextColor={colors.textSub}
        style={[styles.input, multiline && styles.multiline, !!error && styles.inputError]}
        textAlignVertical={multiline ? 'top' : 'center'}
        accessibilityLabel={label}
      />
      <View style={styles.meta}>
        {error ? <Text style={styles.error}>{error}</Text> : <View />}
        {maxLength ? (
          <Text style={[styles.counter, value.length > maxLength && styles.error]}>
            {value.length}/{maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** 選択肢をボタンのように並べて1つ選ばせる部品。 */
export function ChipSelect<T extends string>({
  label,
  required,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  required?: boolean;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *必須</Text> : null}
      </Text>
      <View style={styles.chips}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  required: { color: colors.danger, fontSize: fontSize.sm, fontWeight: '600' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
    color: colors.text,
    fontSize: fontSize.lg,
  },
  multiline: { minHeight: 120 },
  inputError: { borderColor: colors.danger },
  meta: { flexDirection: 'row', justifyContent: 'space-between' },
  error: { color: colors.danger, fontSize: fontSize.sm },
  counter: { color: colors.textSub, fontSize: fontSize.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSub, fontSize: fontSize.md },
  chipTextSelected: { color: '#FFFFFF', fontWeight: '700' },
});
