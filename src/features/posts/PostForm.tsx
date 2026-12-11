import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Tag } from '@/components/Tag';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import {
  POST_CATEGORIES,
  POST_MAX_LENGTH,
  type CreatePostInput,
  type PostCategory,
} from './types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: CreatePostInput) => void;
};

export function PostForm({ visible, onClose, onSubmit }: Props) {
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<PostCategory>('雑談');
  const [tagText, setTagText] = useState('');
  const remaining = POST_MAX_LENGTH - body.length;
  const canSubmit = body.trim().length > 0 && remaining >= 0;

  const close = () => {
    setBody('');
    setTagText('');
    setCategory('雑談');
    onClose();
  };

  const submit = () => {
    if (!canSubmit) return;
    const tags = tagText
      .split(/[、,，\s]+/)
      .map((tag) => tag.replace(/^#/, '').trim())
      .filter(Boolean)
      .slice(0, 5);
    onSubmit({ body: body.trim(), category, tags });
    close();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={close}><Text style={styles.cancel}>キャンセル</Text></Pressable>
          <Text style={styles.title}>新しい投稿</Text>
          <Pressable onPress={submit} disabled={!canSubmit} style={[styles.postButton, !canSubmit && styles.disabled]}>
            <Text style={styles.postButtonText}>投稿</Text>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.label}>匿名さん Q27 として投稿</Text>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="今なにしてる？大学生活のことを投稿しよう"
            placeholderTextColor={colors.textSub}
            multiline
            maxLength={POST_MAX_LENGTH}
            autoFocus
            textAlignVertical="top"
            style={styles.bodyInput}
          />
          <Text style={[styles.counter, remaining < 20 && styles.counterWarning]}>
            {body.length}/{POST_MAX_LENGTH}
          </Text>

          <Text style={styles.sectionTitle}>カテゴリ</Text>
          <View style={styles.categoryList}>
            {POST_CATEGORIES.filter((item) => item !== 'すべて').map((item) => (
              <Pressable key={item} onPress={() => setCategory(item as PostCategory)}>
                <View style={[styles.categoryChip, category === item && styles.categorySelected]}>
                  <Text style={[styles.categoryText, category === item && styles.categoryTextSelected]}>
                    {item}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionTitle}>ハッシュタグ（任意・最大5個）</Text>
          <TextInput
            value={tagText}
            onChangeText={setTagText}
            placeholder="例：伊都キャンパス, 学食"
            placeholderTextColor={colors.textSub}
            style={styles.tagInput}
          />
          <Text style={styles.helper}>タグは「,」またはスペースで区切ってね。</Text>
          <View style={styles.previewTag}><Tag label={category} /></View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  topBar: {
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancel: { color: colors.textSub, fontSize: fontSize.md },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  postButton: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  disabled: { opacity: 0.4 },
  postButtonText: { color: colors.surface, fontWeight: '700' },
  content: { padding: spacing.lg, gap: spacing.md },
  label: { color: colors.textSub, fontSize: fontSize.sm },
  bodyInput: { minHeight: 150, color: colors.text, fontSize: fontSize.lg, lineHeight: 25 },
  counter: { alignSelf: 'flex-end', color: colors.textSub, fontSize: fontSize.sm },
  counterWarning: { color: colors.danger },
  sectionTitle: { color: colors.text, fontWeight: '700', marginTop: spacing.md },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  categorySelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  categoryText: { color: colors.textSub, fontSize: fontSize.sm },
  categoryTextSelected: { color: colors.primary, fontWeight: '700' },
  tagInput: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text },
  helper: { color: colors.textSub, fontSize: fontSize.sm },
  previewTag: { marginTop: spacing.xs },
});
