import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { PageScroll } from '@/components/PageScroll';
import { EmptyState, ErrorView, LoadingView } from '@/components/StateViews';
import { getClub, updateClub } from '@/features/clubs/api';
import { ClubForm } from '@/features/clubs/components/ClubForm';
import { canManageClub } from '@/features/clubs/permissions';
import { useCurrentUser } from '@/lib/auth';
import { useAsync } from '@/lib/useAsync';

/** /clubs/[id]/edit … 団体の基本情報の編集（代表と運営管理者のみ）。 */
export default function EditClubScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useCurrentUser();
  const load = useCallback(() => getClub(id, user?.id ?? null), [id, user?.id]);
  const { data: club, error, loading, reload } = useAsync(load);

  let body;
  if (error) {
    body = <ErrorView error={error} onRetry={reload} />;
  } else if (loading && club === undefined) {
    body = <LoadingView />;
  } else if (!club) {
    body = (
      <EmptyState
        title="団体が見つかりません"
        message="削除された可能性があります。"
        actionLabel="一覧へ"
        onAction={() => router.replace('/clubs')}
      />
    );
  } else if (!canManageClub(user, club.myRole)) {
    body = (
      <EmptyState
        title="編集できません"
        message="団体情報を編集できるのは代表または運営管理者だけです。"
        actionLabel="詳細へ戻る"
        onAction={() => router.back()}
      />
    );
  } else {
    body = (
      <PageScroll>
        <ClubForm
          key={club.id}
          submitLabel="変更を保存する"
          initial={{
            name: club.name,
            category: club.category,
            summary: club.summary,
            description: club.description,
            schedule: club.schedule,
            location: club.location,
            themeColor: club.themeColor,
            coverImageUrl: club.coverImageUrl,
          }}
          onSubmit={async (input) => {
            await updateClub(user, club.id, input);
            router.back();
          }}
        />
      </PageScroll>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: '団体情報を編集' }} />
      {body}
    </>
  );
}
