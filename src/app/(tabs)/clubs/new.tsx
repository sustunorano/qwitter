import { router, Stack } from 'expo-router';

import { PageScroll } from '@/components/PageScroll';
import { EmptyState } from '@/components/StateViews';
import { createClub } from '@/features/clubs/api';
import { ClubForm } from '@/features/clubs/components/ClubForm';
import { canCreateClub } from '@/features/clubs/permissions';
import { useCurrentUser } from '@/lib/auth';

/** /clubs/new … 団体の新規作成。作成者は自動で代表(admin)として登録される。 */
export default function NewClubScreen() {
  const user = useCurrentUser();

  if (!canCreateClub(user)) {
    return (
      <>
        <Stack.Screen options={{ title: '団体を作成' }} />
        <EmptyState
          title="ログインが必要です"
          message="団体を作るには、右上のメニューからユーザーを選んでください。"
        />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: '団体を作成' }} />
      <PageScroll>
        <ClubForm
          submitLabel="団体を作成する"
          onSubmit={async (input) => {
            const id = await createClub(user, input);
            router.replace(`/clubs/${id}`);
          }}
        />
      </PageScroll>
    </>
  );
}
