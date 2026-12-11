import { router, Stack } from 'expo-router';
import { useCallback, useMemo, useState, type ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { pageListStyle } from '@/components/PageScroll';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { isMockBackend, listClubs } from '@/features/clubs/api';
import { ClubCard } from '@/features/clubs/components/ClubCard';
import { DEFAULT_CLUB_FILTER, filterClubs, type ClubFilter } from '@/features/clubs/filters';
import { canCreateClub, canReviewOfficial } from '@/features/clubs/permissions';
import { CLUB_CATEGORIES, categoryLabel } from '@/features/clubs/types';
import { useCurrentUser } from '@/lib/auth';
import { notify } from '@/lib/dialog';
import { useAsync } from '@/lib/useAsync';

/** /clubs … サークル一覧（キーワード検索・カテゴリ絞り込み・公認ステータス絞り込み）。 */
export default function ClubsIndexScreen() {
  const user = useCurrentUser();
  const [filter, setFilter] = useState<ClubFilter>(DEFAULT_CLUB_FILTER);

  const load = useCallback(() => listClubs(user?.id ?? null), [user?.id]);
  const { data, error, loading, reload } = useAsync(load);

  const filtered = useMemo(() => (data ? filterClubs(data, filter) : []), [data, filter]);
  const pendingClubs = useMemo(
    () => (data ?? []).filter((c) => c.verificationRequestStatus === 'pending'),
    [data],
  );
  const isFiltering = filter.keyword !== '' || filter.category !== 'all' || filter.officialOnly;

  const goCreate = () => {
    if (!canCreateClub(user)) {
      notify('ログインが必要です', '団体を作るには、右上のメニューからユーザーを選んでください。');
      return;
    }
    router.push('/clubs/new');
  };

  const header = (
    <View style={styles.header}>
      {isMockBackend ? (
        <Text style={styles.mockNotice}>
          ローカルモック動作中（.env に Supabase を設定すると本番DBへ接続します）
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button label="＋ 団体を作る" onPress={goCreate} />
        <Button label="📅 カレンダー" variant="secondary" onPress={() => router.push('/clubs/calendar')} />
        <Button label="📝 最新ブログ" variant="secondary" onPress={() => router.push('/clubs/posts')} />
      </View>

      {canReviewOfficial(user) && pendingClubs.length > 0 ? (
        <Card style={styles.adminCard}>
          <Text style={styles.adminTitle}>
            運営管理者：公認申請の審査待ち（{pendingClubs.length}件）
          </Text>
          <View style={styles.chips}>
            {pendingClubs.map((club) => (
              <Pressable
                key={club.id}
                style={styles.pendingChip}
                onPress={() => router.push(`/clubs/${club.id}`)}
                accessibilityRole="link"
              >
                <Text style={styles.pendingChipText}>▶ {club.name} を審査する</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      <TextInput
        value={filter.keyword}
        onChangeText={(keyword) => setFilter((f) => ({ ...f, keyword }))}
        placeholder="団体名・紹介文・活動場所で検索"
        placeholderTextColor={colors.textSub}
        style={styles.search}
        accessibilityLabel="検索"
        returnKeyType="search"
      />

      <View style={styles.chips}>
        <FilterChip
          label="すべて"
          selected={filter.category === 'all'}
          onPress={() => setFilter((f) => ({ ...f, category: 'all' }))}
        />
        {CLUB_CATEGORIES.map((category) => (
          <FilterChip
            key={category}
            label={categoryLabel[category]}
            selected={filter.category === category}
            onPress={() => setFilter((f) => ({ ...f, category }))}
          />
        ))}
      </View>

      <View style={styles.chips}>
        <FilterChip
          label="公認：すべて"
          selected={!filter.officialOnly}
          onPress={() => setFilter((f) => ({ ...f, officialOnly: false }))}
        />
        <FilterChip
          label="✔ 大学公認のみ"
          selected={filter.officialOnly}
          onPress={() => setFilter((f) => ({ ...f, officialOnly: true }))}
        />
      </View>

      {data ? <Text style={styles.count}>{filtered.length}件の団体</Text> : null}
    </View>
  );

  let emptyView: ReactElement | undefined;
  if (error) {
    emptyView = <ErrorView error={error} onRetry={reload} />;
  } else if (loading && !data) {
    emptyView = <LoadingView />;
  } else if (data && data.length === 0) {
    emptyView = (
      <EmptyState
        title="まだ団体がありません"
        message="最初の団体を作ってみましょう。"
        actionLabel={canCreateClub(user) ? '団体を作る' : undefined}
        onAction={goCreate}
      />
    );
  } else if (data && filtered.length === 0 && isFiltering) {
    emptyView = (
      <EmptyState
        title="条件に合う団体が見つかりません"
        message="キーワードや絞り込み条件を変えてみてください。"
        actionLabel="絞り込みをリセット"
        onAction={() => setFilter(DEFAULT_CLUB_FILTER)}
      />
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: '部活・サークル' }} />
      <FlatList
        style={styles.list}
        contentContainerStyle={pageListStyle}
        data={emptyView ? [] : filtered}
        keyExtractor={(club) => club.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={emptyView}
        refreshing={loading && !!data}
        onRefresh={reload}
        renderItem={({ item }) => (
          <ClubCard
            club={item}
            showRequestBadge={canReviewOfficial(user)}
            onPress={() => router.push(`/clubs/${item.id}`)}
          />
        )}
      />
    </>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  header: { gap: spacing.sm, marginBottom: spacing.sm },
  mockNotice: {
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    fontSize: fontSize.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  adminCard: { backgroundColor: '#FFFBEB', borderColor: '#F59E0B', padding: spacing.md },
  adminTitle: { color: '#B45309', fontSize: fontSize.sm, fontWeight: '700' },
  pendingChip: {
    backgroundColor: '#FEF3C7',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  pendingChipText: { color: '#92400E', fontSize: fontSize.sm, fontWeight: '700' },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 44,
    color: colors.text,
    fontSize: fontSize.lg,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSub, fontSize: fontSize.sm },
  chipTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  count: { color: colors.textSub, fontSize: fontSize.sm },
});
