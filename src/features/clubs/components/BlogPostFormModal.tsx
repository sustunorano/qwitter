import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { TextField } from '@/components/Form';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { notify } from '@/lib/dialog';
import { todayKey } from '../calendar';
import { pickImage, uploadImage, type PickedImage } from '../images';
import { blogPostSchema, validate, type BlogPostInput, type FieldErrors } from '../validation';

/** 活動ブログの新規投稿モーダル（タイトル80字・本文2000字・活動日・写真1枚）。 */
export function BlogPostFormModal({
  visible,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: BlogPostInput) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [activityDate, setActivityDate] = useState(todayKey());
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setTitle('');
    setBody('');
    setActivityDate(todayKey());
    setPickedImage(null);
    setErrors({});
    onClose();
  };

  const handlePickPhoto = async () => {
    try {
      const img = await pickImage();
      if (img) setPickedImage(img);
    } catch (e) {
      notify('写真を選べませんでした', e instanceof Error ? e.message : undefined);
    }
  };

  const handleSubmit = async () => {
    const result = validate(blogPostSchema, {
      title,
      body,
      activityDate,
      imageUrl: null,
    });
    setErrors(result.ok ? {} : result.errors);
    if (!result.ok) return;

    setSubmitting(true);
    try {
      const value = { ...result.value };
      if (pickedImage) {
        value.imageUrl = await uploadImage(pickedImage, 'blog');
      }
      await onSubmit(value);
      resetAndClose();
    } catch (e) {
      notify('記事を投稿できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={resetAndClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={resetAndClose} accessibilityRole="button" accessibilityLabel="閉じる">
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>活動ブログを投稿</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField
            label="タイトル"
            required
            value={title}
            onChangeText={setTitle}
            maxLength={80}
            error={errors.title}
            placeholder="例：新歓ライブを開催しました！"
          />

          <View style={styles.dateGroup}>
            <TextField
              label="活動日（任意・YYYY-MM-DD）"
              value={activityDate}
              onChangeText={setActivityDate}
              error={errors.activityDate}
              placeholder="2026-04-12"
            />
            <View style={styles.quickRow}>
              <Pressable style={styles.quickChip} onPress={() => setActivityDate(todayKey())}>
                <Text style={styles.quickText}>今日</Text>
              </Pressable>
              <Pressable style={styles.quickChip} onPress={() => setActivityDate('')}>
                <Text style={styles.quickText}>クリア</Text>
              </Pressable>
            </View>
          </View>

          <TextField
            label="本文"
            required
            value={body}
            onChangeText={setBody}
            maxLength={2000}
            multiline
            error={errors.body}
            placeholder="活動の様子や感想を書こう"
          />

          <View style={styles.photoBox}>
            <Text style={styles.label}>写真（任意・1枚）</Text>
            {pickedImage ? (
              <Image source={{ uri: pickedImage.uri }} style={styles.preview} resizeMode="cover" />
            ) : null}
            <View style={styles.row}>
              <Button
                label={pickedImage ? '写真を変更' : '📷 写真を選ぶ'}
                variant="secondary"
                onPress={handlePickPhoto}
              />
              {pickedImage ? (
                <Button label="外す" variant="secondary" onPress={() => setPickedImage(null)} />
              ) : null}
            </View>
            <Text style={styles.hint}>JPG / PNG / WebP（自動リサイズ・上限5MB）</Text>
          </View>

          <Button label="記事を公開する" onPress={handleSubmit} loading={submitting} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 56,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  dateGroup: { gap: spacing.xs },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  quickChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  quickText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  photoBox: { gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSize.md, fontWeight: '700' },
  preview: { width: '100%', height: 200, borderRadius: radius.md, backgroundColor: '#E5E7EB' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textSub, fontSize: fontSize.sm },
});
