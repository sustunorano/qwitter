import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ChipSelect, TextField } from '@/components/Form';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { notify } from '@/lib/dialog';
import { pickImage, uploadImage, type PickedImage } from '../images';
import { CLUB_CATEGORIES, categoryLabel, type ClubCategory } from '../types';
import { clubSchema, validate, type ClubInput, type FieldErrors } from '../validation';

const THEME_COLORS = ['#2563EB', '#7C3AED', '#16A34A', '#D97706', '#DC2626', '#0891B2', '#DB2777', '#6B7280'];

const CATEGORY_OPTIONS = CLUB_CATEGORIES.map((value) => ({ value, label: categoryLabel[value] }));

/** 団体の作成・編集で共通に使う入力フォーム。 */
export function ClubForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: ClubInput;
  submitLabel: string;
  onSubmit: (input: ClubInput) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState<ClubCategory | null>(initial?.category ?? null);
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [schedule, setSchedule] = useState(initial?.schedule ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [themeColor, setThemeColor] = useState<string | null>(initial?.themeColor ?? null);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(initial?.coverImageUrl ?? null);
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const preview = pickedImage?.uri ?? coverImageUrl;

  const handlePickImage = async () => {
    try {
      const image = await pickImage();
      if (image) setPickedImage(image);
    } catch (e) {
      notify('画像を選べませんでした', e instanceof Error ? e.message : undefined);
    }
  };

  const handleSubmit = async () => {
    const result = validate(clubSchema, {
      name,
      category,
      summary,
      description,
      schedule,
      location,
      themeColor,
      coverImageUrl,
    });
    setErrors(result.ok ? {} : result.errors);
    if (!result.ok) return;

    setSubmitting(true);
    try {
      const value = { ...result.value };
      if (pickedImage) value.coverImageUrl = await uploadImage(pickedImage, 'covers');
      await onSubmit(value);
    } catch (e) {
      notify('保存できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.form}>
      <TextField label="団体名" required value={name} onChangeText={setName} maxLength={50} error={errors.name} placeholder="例：九大軽音楽部" />
      <ChipSelect label="カテゴリ" required options={CATEGORY_OPTIONS} value={category} onChange={setCategory} error={errors.category} />
      <TextField label="ひとこと紹介" required value={summary} onChangeText={setSummary} maxLength={100} error={errors.summary} placeholder="団体の魅力を一言で" />
      <TextField label="詳細説明" value={description} onChangeText={setDescription} maxLength={1000} multiline error={errors.description} placeholder="活動内容、雰囲気、入部方法など" />
      <TextField label="活動日時" value={schedule} onChangeText={setSchedule} maxLength={100} error={errors.schedule} placeholder="例：毎週 火・木 18:00〜" />
      <TextField label="活動場所" value={location} onChangeText={setLocation} maxLength={100} error={errors.location} placeholder="例：伊都キャンパス 学生会館" />

      <View style={styles.group}>
        <Text style={styles.label}>テーマカラー</Text>
        <View style={styles.swatches}>
          {THEME_COLORS.map((color) => (
            <Pressable
              key={color}
              onPress={() => setThemeColor(themeColor === color ? null : color)}
              accessibilityRole="button"
              accessibilityLabel={`テーマカラー ${color}`}
              accessibilityState={{ selected: themeColor === color }}
              style={[styles.swatch, { backgroundColor: color }, themeColor === color && styles.swatchSelected]}
            />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>カバー画像</Text>
        {preview ? <Image source={{ uri: preview }} style={styles.preview} resizeMode="cover" /> : null}
        <View style={styles.row}>
          <Button label={preview ? '画像を変更' : '画像を選ぶ'} variant="secondary" onPress={handlePickImage} />
          {preview ? (
            <Button
              label="画像を外す"
              variant="secondary"
              onPress={() => {
                setPickedImage(null);
                setCoverImageUrl(null);
              }}
            />
          ) : null}
        </View>
        <Text style={styles.hint}>JPG / PNG / WebP、5MBまで</Text>
      </View>

      <Button label={submitLabel} onPress={handleSubmit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  group: { gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  hint: { color: colors.textSub, fontSize: fontSize.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  swatch: { width: 36, height: 36, borderRadius: radius.pill, borderWidth: 3, borderColor: 'transparent' },
  swatchSelected: { borderColor: colors.text },
  preview: { width: '100%', height: 160, borderRadius: radius.md },
});
