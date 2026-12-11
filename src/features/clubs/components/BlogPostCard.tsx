import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { formatDateJa } from '../calendar';
import type { ClubPost } from '../types';

function formatIsoDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

/** 活動ブログ記事1件分のカード。タップすると詳細モーダルが開きます。 */
export function BlogPostCard({
  post,
  showClubName,
  onPress,
  onPressClub,
}: {
  post: ClubPost;
  showClubName?: boolean;
  onPress: () => void;
  onPressClub?: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={post.title}>
      <Card style={styles.card}>
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} style={styles.photo} resizeMode="cover" />
        ) : null}
        <View style={styles.body}>
          {showClubName ? (
            <Pressable
              onPress={(e) => {
                if (onPressClub) {
                  e.stopPropagation();
                  onPressClub();
                }
              }}
              disabled={!onPressClub}
              style={styles.clubChip}
            >
              <Ionicons name="people-outline" size={14} color={colors.primary} />
              <Text style={styles.clubText}>{post.clubName}</Text>
            </Pressable>
          ) : null}

          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.excerpt} numberOfLines={3}>
            {post.body}
          </Text>

          <View style={styles.footer}>
            <Text style={styles.meta}>
              ✍️ {post.authorName} ・{' '}
              {post.activityDate
                ? `活動日 ${formatDateJa(post.activityDate)}`
                : formatIsoDate(post.createdAt)}
            </Text>
            <View style={styles.likeInfo}>
              <Ionicons
                name={post.likedByMe ? 'heart' : 'heart-outline'}
                size={16}
                color={post.likedByMe ? '#E11D48' : colors.textSub}
              />
              <Text style={[styles.likeCount, post.likedByMe && styles.likedText]}>
                {post.likeCount}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden', gap: 0 },
  photo: { width: '100%', height: 180, backgroundColor: '#E5E7EB' },
  body: { padding: spacing.lg, gap: spacing.xs },
  clubChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  clubText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700', marginTop: 2 },
  excerpt: { color: colors.textSub, fontSize: fontSize.md, lineHeight: 21 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  meta: { color: colors.textSub, fontSize: fontSize.sm, flexShrink: 1 },
  likeInfo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  likeCount: { color: colors.textSub, fontSize: fontSize.sm, fontWeight: '700' },
  likedText: { color: '#E11D48' },
});
