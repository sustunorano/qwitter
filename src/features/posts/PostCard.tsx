import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import type { Post } from './types';

type Props = {
  post: Post;
  onLike: () => void;
  onReply: () => void;
  onReport: () => void;
  onDelete?: () => void;
};

/** 匿名投稿1件分のカード。 */
export function PostCard({ post, onLike, onReply, onReport, onDelete }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={18} color={colors.primary} />
          </View>
          <View style={styles.authorBlock}>
            <Text style={styles.author}>{post.authorLabel}</Text>
            <Text style={styles.sub}>{post.createdAt}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {onDelete ? (
            <Pressable onPress={onDelete} hitSlop={8} accessibilityLabel="投稿を削除">
              <Ionicons name="trash-outline" size={18} color={colors.textSub} />
            </Pressable>
          ) : null}
          <Pressable onPress={onReport} hitSlop={8} accessibilityLabel="投稿を通報">
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSub} />
          </Pressable>
        </View>
      </View>

      <View style={styles.tags}>
        <Tag label={post.category} />
        {post.tags.map((tag) => (
          <Text key={tag} style={styles.hashtag}>
            #{tag}
          </Text>
        ))}
      </View>

      <Text style={styles.body}>{post.body}</Text>

      <View style={styles.footer}>
        <Pressable style={styles.action} onPress={onLike} accessibilityRole="button">
          <Ionicons
            name={post.likedByMe ? 'heart' : 'heart-outline'}
            size={20}
            color={post.likedByMe ? colors.danger : colors.textSub}
          />
          <Text style={[styles.actionText, post.likedByMe && styles.likedText]}>
            {post.likeCount}
          </Text>
        </Pressable>
        <Pressable style={styles.action} onPress={onReply} accessibilityRole="button">
          <Ionicons name="chatbubble-outline" size={19} color={colors.textSub} />
          <Text style={styles.actionText}>{post.replyCount}</Text>
          <Text style={styles.replyLabel}>返信</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorBlock: { gap: 2 },
  author: { fontWeight: '700', color: colors.text, fontSize: fontSize.md },
  sub: { color: colors.textSub, fontSize: fontSize.sm },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  hashtag: { color: colors.primary, fontSize: fontSize.sm },
  body: { color: colors.text, fontSize: fontSize.lg, lineHeight: 24 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  actionText: { color: colors.textSub, fontSize: fontSize.sm },
  likedText: { color: colors.danger },
  replyLabel: { color: colors.textSub, fontSize: fontSize.sm },
});
