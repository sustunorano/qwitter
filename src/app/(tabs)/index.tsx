import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Tag } from '@/components/Tag';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { PostCard } from '@/features/posts/PostCard';
import { PostForm } from '@/features/posts/PostForm';
import {
  createPost,
  createReply,
  deletePost,
  getPosts,
  isLocalMode,
  setPostLike,
} from '@/features/posts/api';
import { POST_CATEGORIES, type Post, type PostCategory } from '@/features/posts/types';

export default function PostsScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<(typeof POST_CATEGORIES)[number]>('すべて');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const showError = useCallback((title: string, e: unknown) => {
    Alert.alert(title, e instanceof Error ? e.message : '通信状況を確認して、もう一度お試しください。');
  }, []);

  const load = useCallback(async () => {
    try {
      setPosts(await getPosts());
    } catch (e) {
      showError('投稿を読み込めませんでした', e);
    }
  }, [showError]);

  useEffect(() => {
    let mounted = true;
    getPosts()
      .then((data) => {
        if (mounted) setPosts(data);
      })
      .catch((e) => showError('投稿を読み込めませんでした', e))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [showError]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const visiblePosts = useMemo(
    () =>
      posts.filter(
        (post) => selectedCategory === 'すべて' || post.category === selectedCategory,
      ),
    [posts, selectedCategory],
  );

  const selectedPost = posts.find((post) => post.id === selectedPostId) ?? null;

  const handleCreatePost = async (input: { body: string; category: PostCategory; tags: string[] }) => {
    try {
      const post = await createPost(input);
      setPosts((current) => [post, ...current]);
    } catch (e) {
      showError('投稿できませんでした', e);
    }
  };

  const handleLike = async (postId: string) => {
    const target = posts.find((post) => post.id === postId);
    if (!target) return;
    const liked = !target.likedByMe;
    const apply = (isLiked: boolean) =>
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                likedByMe: isLiked,
                likeCount: Math.max(0, post.likeCount + (isLiked ? 1 : -1)),
              }
            : post,
        ),
      );
    apply(liked); // 先に画面へ反映して、失敗したら元に戻す
    try {
      await setPostLike(postId, liked);
    } catch (e) {
      apply(!liked);
      showError('いいねできませんでした', e);
    }
  };

  const handleReply = async () => {
    if (!selectedPost || !replyText.trim()) return;
    const postId = selectedPost.id;
    try {
      const reply = await createReply(postId, replyText);
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? { ...post, replies: [...post.replies, reply], replyCount: post.replyCount + 1 }
            : post,
        ),
      );
      setReplyText('');
    } catch (e) {
      showError('返信できませんでした', e);
    }
  };

  const handleReport = (postId: string) => {
    Alert.alert('投稿を通報', 'この投稿を通報しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '通報する',
        style: 'destructive',
        onPress: () => Alert.alert('通報を受け付けました', 'ご協力ありがとうございます。'),
      },
    ]);
    void postId;
  };

  const handleDelete = (postId: string) => {
    Alert.alert('投稿を削除', 'この投稿を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除する',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePost(postId);
            setPosts((current) => current.filter((post) => post.id !== postId));
            setSelectedPostId(null);
          } catch (e) {
            showError('削除できませんでした', e);
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.heading}>
        <View>
          <Text style={styles.headingTitle}>みんなの投稿</Text>
          <Text style={styles.headingSub}>九大生の日常を、匿名で気軽に。</Text>
        </View>
        <Ionicons name="sparkles-outline" size={23} color={colors.primary} />
      </View>

      {isLocalMode ? (
        <Text style={styles.localNotice}>
          お試しモード：投稿はこの端末の中だけに保存されます（Supabase未設定）
        </Text>
      ) : null}

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={POST_CATEGORIES}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <Pressable onPress={() => setSelectedCategory(item)}>
              <View style={[styles.filterChip, selectedCategory === item && styles.filterSelected]}>
                <Text style={[styles.filterText, selectedCategory === item && styles.filterTextSelected]}>
                  {item}
                </Text>
              </View>
            </Pressable>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={visiblePosts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => setSelectedPostId(item.id)}>
              <PostCard
                post={item}
                onLike={() => handleLike(item.id)}
                onReply={() => setSelectedPostId(item.id)}
                onReport={() => handleReport(item.id)}
                onDelete={item.isMine ? () => handleDelete(item.id) : undefined}
              />
            </Pressable>
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>まだ投稿がありません</Text>
              <Text style={styles.emptyText}>最初の投稿をしてみよう！</Text>
            </View>
          }
        />
      )}

      <FloatingButton label="投稿する" onPress={() => setFormVisible(true)} />
      <PostForm visible={formVisible} onClose={() => setFormVisible(false)} onSubmit={handleCreatePost} />

      <Modal
        visible={selectedPost !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedPostId(null)}
      >
        <View style={styles.detailContainer}>
          <View style={styles.detailHeader}>
            <Pressable onPress={() => setSelectedPostId(null)}>
              <Ionicons name="close" size={25} color={colors.text} />
            </Pressable>
            <Text style={styles.detailTitle}>投稿</Text>
            <View style={styles.headerSpacer} />
          </View>
          {selectedPost ? (
            <>
              <View style={styles.detailContent}>
                <Text style={styles.detailAuthor}>{selectedPost.authorLabel} ・ {selectedPost.createdAt}</Text>
                <View style={styles.detailTags}>
                  <Tag label={selectedPost.category} />
                  {selectedPost.tags.map((tag) => <Text key={tag} style={styles.detailHashtag}>#{tag}</Text>)}
                </View>
                <Text style={styles.detailBody}>{selectedPost.body}</Text>
                <View style={styles.replyDivider} />
                <Text style={styles.repliesTitle}>返信 {selectedPost.replyCount}件</Text>
                {selectedPost.replies.map((reply) => (
                  <View key={reply.id} style={styles.replyItem}>
                    <View style={styles.replyAvatar}><Ionicons name="person" size={15} color={colors.primary} /></View>
                    <View style={styles.replyContent}>
                      <Text style={styles.replyAuthor}>{reply.authorLabel} <Text style={styles.replyTime}>{reply.createdAt}</Text></Text>
                      <Text style={styles.replyBody}>{reply.body}</Text>
                    </View>
                  </View>
                ))}
                {selectedPost.replies.length === 0 ? (
                  <Text style={styles.noReplies}>まだ返信はありません。最初に返信してみよう！</Text>
                ) : null}
              </View>
              <View style={styles.replyComposer}>
                <TextInput
                  value={replyText}
                  onChangeText={setReplyText}
                  placeholder="返信を入力..."
                  placeholderTextColor={colors.textSub}
                  style={styles.replyInput}
                  multiline
                />
                <Pressable
                  onPress={handleReply}
                  disabled={!replyText.trim()}
                  style={[styles.sendButton, !replyText.trim() && styles.sendDisabled]}
                >
                  <Ionicons name="send" size={18} color={colors.surface} />
                </Pressable>
              </View>
            </>
          ) : null}
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headingTitle: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  headingSub: { color: colors.textSub, fontSize: fontSize.sm, marginTop: spacing.xs },
  localNotice: {
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    fontSize: fontSize.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  filterContainer: { borderBottomWidth: 1, borderBottomColor: colors.border },
  filterList: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  filterChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSub, fontSize: fontSize.sm },
  filterTextSelected: { color: colors.surface, fontWeight: '700' },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 110 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm },
  emptyTitle: { color: colors.text, fontWeight: '700', fontSize: fontSize.lg },
  emptyText: { color: colors.textSub, fontSize: fontSize.md },
  detailContainer: { flex: 1, backgroundColor: colors.surface },
  detailHeader: {
    height: 58,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  headerSpacer: { width: 25 },
  detailContent: { flex: 1, padding: spacing.lg, gap: spacing.md },
  detailAuthor: { color: colors.textSub, fontSize: fontSize.sm },
  detailTags: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  detailHashtag: { color: colors.primary, fontSize: fontSize.sm },
  detailBody: { color: colors.text, fontSize: fontSize.lg, lineHeight: 26 },
  replyDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  repliesTitle: { color: colors.text, fontWeight: '700', fontSize: fontSize.md },
  replyItem: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  replyAvatar: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replyContent: { flex: 1, gap: spacing.xs },
  replyAuthor: { color: colors.text, fontWeight: '700', fontSize: fontSize.sm },
  replyTime: { color: colors.textSub, fontWeight: '400' },
  replyBody: { color: colors.text, fontSize: fontSize.md, lineHeight: 21 },
  noReplies: { color: colors.textSub, fontSize: fontSize.sm, paddingVertical: spacing.md },
  replyComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  replyInput: {
    flex: 1,
    maxHeight: 100,
    minHeight: 42,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
});

