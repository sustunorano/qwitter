import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { PageScroll } from '@/components/PageScroll';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { deleteClub, getClub, joinClub, leaveClub, listMembers } from '@/features/clubs/api';
import { ClubBlogTab } from '@/features/clubs/components/ClubBlogTab';
import { ClubEventsTab } from '@/features/clubs/components/ClubEventsTab';
import { MemberList } from '@/features/clubs/components/MemberList';
import { MembershipBadge, OfficialBadge } from '@/features/clubs/components/OfficialBadge';
import { OfficialPanel } from '@/features/clubs/components/OfficialPanel';
import { canJoin, canLeave, canManageClub } from '@/features/clubs/permissions';
import { categoryColor, categoryLabel } from '@/features/clubs/types';
import { useCurrentUser } from '@/lib/auth';
import { confirmDialog, notify } from '@/lib/dialog';
import { useAsync } from '@/lib/useAsync';

type Tab = 'overview' | 'events' | 'blog';
const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: '概要・メンバー' },
  { key: 'events', label: 'イベント予定' },
  { key: 'blog', label: '活動ブログ' },
];

/** /clubs/[id] … 団体詳細画面（基本情報・所属/退会・公認申請/審査・3タブ切替）。 */
export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const [tab, setTab] = useState<Tab>('overview');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [club, members] = await Promise.all([getClub(id, user?.id ?? null), listMembers(id)]);
    return { club, members };
  }, [id, user?.id]);
  const { data, error, loading, reload } = useAsync(load);

  if (error) {
    return (
      <>
        <Stack.Screen options={{ title: '団体詳細' }} />
        <ErrorView error={error} onRetry={reload} />
      </>
    );
  }
  if (!data) {
    return (
      <>
        <Stack.Screen options={{ title: '団体詳細' }} />
        <LoadingView />
      </>
    );
  }
  const { club, members } = data;
  if (!club) {
    return (
      <>
        <Stack.Screen options={{ title: '部活・サークル' }} />
        <EmptyState
          title="団体が見つかりません"
          message="削除された可能性があります。"
          actionLabel="一覧へ"
          onAction={() => router.replace('/clubs')}
        />
      </>
    );
  }

  const run = async (task: () => Promise<void>, after?: () => void) => {
    setBusy(true);
    try {
      await task();
      if (after) {
        after();
      } else {
        reload();
      }
    } catch (e) {
      notify('実行できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = () => run(() => joinClub(user, club.id));

  const handleLeave = async () => {
    const ok = await confirmDialog('退会しますか？', `「${club.name}」から退会します。`, '退会する', true);
    if (ok) await run(() => leaveClub(user, club.id));
  };

  const handleDelete = async () => {
    const ok = await confirmDialog(
      '団体を削除しますか？',
      `「${club.name}」とその活動記録（イベント・ブログ）がすべて削除されます。この操作は取り消せません。`,
      '削除する',
      true,
    );
    if (ok) await run(() => deleteClub(user, club.id), () => router.replace('/clubs'));
  };

  const accent = club.themeColor ?? categoryColor[club.category];

  let membership: ReactNode;
  if (!user) {
    membership = (
      <Text style={styles.note}>
        所属するにはログインが必要です（右上のメニューからユーザーを選択してください）。
      </Text>
    );
  } else if (club.myRole === 'admin') {
    membership = <Text style={styles.leader}>代表（退会不可・削除のみ）</Text>;
  } else if (canLeave(user, club.myRole)) {
    membership = (
      <Button label="所属中（退会する）" variant="secondary" onPress={handleLeave} loading={busy} />
    );
  } else if (canJoin(user, club.myRole)) {
    membership = <Button label="このサークルに所属する" onPress={handleJoin} loading={busy} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: club.name }} />
      <PageScroll onRefresh={reload} refreshing={loading}>
        <Card style={styles.headerCard}>
          <View style={[styles.accent, { backgroundColor: accent }]} />
          {club.coverImageUrl ? (
            <Image source={{ uri: club.coverImageUrl }} style={styles.cover} resizeMode="cover" />
          ) : null}
          <View style={styles.headerBody}>
            <View style={styles.badges}>
              <OfficialBadge status={club.officialStatus} />
              <MembershipBadge role={club.myRole} />
            </View>
            <Text style={styles.name}>{club.name}</Text>
            <Text style={styles.category}>{categoryLabel[club.category]}</Text>
            <Text style={styles.summary}>{club.summary}</Text>
            <Text style={styles.meta}>👥 {club.memberCount}人が所属</Text>
            <View style={styles.actions}>{membership}</View>
            {canManageClub(user, club.myRole) ? (
              <View style={styles.manage}>
                <Button
                  label="基本情報を編集"
                  variant="secondary"
                  onPress={() => router.push(`/clubs/${club.id}/edit`)}
                />
                <Button label="団体を削除" variant="danger" onPress={handleDelete} disabled={busy} />
              </View>
            ) : null}
          </View>
        </Card>

        <OfficialPanel
          key={`${club.officialStatus}-${club.verificationRequestStatus}-${club.verificationRequestType ?? ''}`}
          club={club}
          user={user}
          onChanged={reload}
        />

        <View style={styles.tabs}>
          {TABS.map((t) => (
            <Pressable
              key={t.key}
              style={[styles.tab, tab === t.key && styles.tabSelected]}
              onPress={() => setTab(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t.key }}
            >
              <Text style={[styles.tabText, tab === t.key && styles.tabTextSelected]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'overview' ? (
          <View style={styles.section}>
            <Card>
              <Text style={styles.sectionTitle}>団体について</Text>
              <Text style={styles.body}>{club.description ?? '詳細説明はまだ登録されていません。'}</Text>
              <Text style={styles.meta}>🕒 活動日時：{club.schedule ?? '未定'}</Text>
              <Text style={styles.meta}>📍 活動場所：{club.location ?? '未定'}</Text>
            </Card>
            <Card>
              <Text style={styles.sectionTitle}>所属メンバー（{members.length}人）</Text>
              {members.length === 0 ? (
                <Text style={styles.note}>まだメンバーがいません。</Text>
              ) : (
                <MemberList members={members} />
              )}
            </Card>
          </View>
        ) : null}

        {tab === 'events' ? <ClubEventsTab club={club} user={user} /> : null}
        {tab === 'blog' ? <ClubBlogTab club={club} user={user} /> : null}
      </PageScroll>
    </>
  );
}

const styles = StyleSheet.create({
  headerCard: { padding: 0, overflow: 'hidden', gap: 0 },
  accent: { height: 8 },
  cover: { width: '100%', height: 180, backgroundColor: '#E5E7EB' },
  headerBody: { padding: spacing.lg, gap: spacing.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  name: { color: colors.text, fontSize: fontSize.xl, fontWeight: '800' },
  category: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
  summary: { color: colors.text, fontSize: fontSize.lg },
  meta: { color: colors.textSub, fontSize: fontSize.md },
  actions: { marginTop: spacing.sm, gap: spacing.sm },
  manage: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  note: { color: colors.textSub, fontSize: fontSize.sm },
  leader: {
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    fontWeight: '700',
    alignSelf: 'flex-start',
  },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabSelected: { borderBottomColor: colors.primary },
  tabText: { color: colors.textSub, fontSize: fontSize.sm, textAlign: 'center' },
  tabTextSelected: { color: colors.primary, fontWeight: '700' },
  section: { gap: spacing.md },
  sectionTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  body: { color: colors.text, fontSize: fontSize.md, lineHeight: 22 },
});
