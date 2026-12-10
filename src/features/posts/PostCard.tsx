import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fontSize, spacing } from '@/constants/theme';
import type { Post } from './types';

/** 匿名投稿 1件分の表示。 */
export function PostCard({ post }: { post: Post }) {
  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.author}>{post.authorLabel}</Text>
        <Text style={styles.sub}>{post.createdAt}</Text>
      </View>
      <Text style={styles.body}>{post.body}</Text>
      <View style={styles.footer}>
        <Text style={styles.sub}>♡ {post.likeCount}</Text>
        <Text style={styles.sub}>💬 {post.replyCount}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  author: { fontWeight: '700', color: colors.text, fontSize: fontSize.md },
  body: { color: colors.text, fontSize: fontSize.lg, lineHeight: 22 },
  footer: { flexDirection: 'row', gap: spacing.lg },
  sub: { color: colors.textSub, fontSize: fontSize.sm },
});
