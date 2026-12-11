import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { confirmDialog, notify } from '@/lib/dialog';
import type { CurrentUser } from '@/lib/mockUsers';
import { deleteBlogPost, setBlogPostLike } from '../api';
import { formatDateJa } from '../calendar';
import { canLike } from '../permissions';
import type { ClubPost } from '../types';

/**
 * 活動ブログ詳細モーダル（仕様書 4-5）。
 * - 写真の拡大表示（画像をタップするとフルスクリーン拡大モーダルを表示）
 * - 「いいね」トグルボタン
 * - 権限がある場合の削除ボタン
 * - 団体詳細ページへの移動リンク
 */
export function BlogPostDetailModal({
  post,
  user,
  canDelete,
  onClose,
  onPressClub,
  onChanged,
  onDeleted,
}: {
  post: ClubPost | null;
  user: CurrentUser | null;
  canDelete: boolean;
  onClose: () => void;
  onPressClub?: () => void;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!post) return null;

  const handleToggleLike = async () => {
    if (!canLike(user)) {
      notify('ログインが必要です', 'いいねするには、右上のメニューからユーザーを選んでください。');
      return;
    }
    setBusy(true);
    try {
      await setBlogPostLike(user, post.id, !post.likedByMe);
      onChanged();
    } catch (e) {
      notify('いいねできませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const ok = await confirmDialog('記事を削除', `「${post.title}」を削除しますか？`, '削除する', true);
    if (!ok) return;
    setBusy(true);
    try {
      await deleteBlogPost(user, post);
      onDeleted();
    } catch (e) {
      notify('削除できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="閉じる">
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            活動ブログ
          </Text>
          {canDelete ? (
            <Pressable
              onPress={handleDelete}
              disabled={busy}
              style={styles.deleteBtn}
              accessibilityRole="button"
              accessibilityLabel="記事を削除"
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={styles.deleteText}>削除</Text>
            </Pressable>
          ) : (
            <View style={{ width: 48 }} />
          )}
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {onPressClub ? (
            <Pressable style={styles.clubLink} onPress={onPressClub} accessibilityRole="link">
              <Ionicons name="people-outline" size={16} color={colors.primary} />
              <Text style={styles.clubLinkText}>{post.clubName}</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary} />
            </Pressable>
          ) : (
            <Text style={styles.clubPlain}>{post.clubName}</Text>
          )}

          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.meta}>
            投稿者：{post.authorName}
            {post.activityDate ? ` ／ 活動日：${formatDateJa(post.activityDate)}` : ''}
          </Text>

          {post.imageUrl ? (
            <Pressable
              onPress={() => setZoomOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="写真を拡大表示"
              style={styles.photoFrame}
            >
              <Image source={{ uri: post.imageUrl }} style={styles.photo} resizeMode="contain" />
              <View style={styles.zoomHint}>
                <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
                <Text style={styles.zoomHintText}>タップして写真を拡大</Text>
              </View>
            </Pressable>
          ) : null}

          <Text style={styles.body}>{post.body}</Text>

          <View style={styles.likeBar}>
            <Pressable
              onPress={handleToggleLike}
              disabled={busy}
              style={[styles.likeButton, post.likedByMe && styles.likeButtonActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: post.likedByMe }}
            >
              <Ionicons
                name={post.likedByMe ? 'heart' : 'heart-outline'}
                size={20}
                color={post.likedByMe ? '#FFFFFF' : '#E11D48'}
              />
              <Text style={[styles.likeButtonText, post.likedByMe && styles.likeButtonTextActive]}>
                {post.likedByMe ? 'いいね済み' : 'いいね'}（{post.likeCount}）
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>

      {post.imageUrl ? (
        <Modal visible={zoomOpen} transparent animationType="fade" onRequestClose={() => setZoomOpen(false)}>
          <Pressable style={styles.zoomBackdrop} onPress={() => setZoomOpen(false)}>
            <View style={styles.zoomTop}>
              <Pressable onPress={() => setZoomOpen(false)} style={styles.zoomClose}>
                <Ionicons name="close-circle" size={34} color="#FFFFFF" />
              </Pressable>
            </View>
            <Image source={{ uri: post.imageUrl }} style={styles.zoomImage} resizeMode="contain" />
          </Pressable>
        </Modal>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: {
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deleteText: { color: colors.danger, fontSize: fontSize.sm, fontWeight: '700' },
  content: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  clubLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  clubLinkText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  clubPlain: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  title: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  meta: { color: colors.textSub, fontSize: fontSize.sm },
  photoFrame: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#111827',
    position: 'relative',
  },
  photo: { width: '100%', height: 280 },
  zoomHint: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  zoomHintText: { color: '#FFFFFF', fontSize: fontSize.sm, fontWeight: '600' },
  body: { color: colors.text, fontSize: fontSize.lg, lineHeight: 26 },
  likeBar: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'flex-start',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderColor: '#E11D48',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  likeButtonActive: { backgroundColor: '#E11D48' },
  likeButtonText: { color: '#E11D48', fontSize: fontSize.md, fontWeight: '700' },
  likeButtonTextActive: { color: '#FFFFFF' },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomTop: { position: 'absolute', top: 24, right: 20, zIndex: 2 },
  zoomClose: { padding: spacing.xs },
  zoomImage: { width: '95%', height: '82%' },
});
