import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';
import { useCurrentUser } from '@/lib/currentUser';

/** サークル一覧（Phase 2 で本実装。今は認証の動作確認用）。 */
export default function ClubsIndexScreen() {
  const user = useCurrentUser();
  return (
    <ScreenContainer>
      <Text style={styles.text}>
        {user ? `${user.name} としてログイン中` : '未ログイン（ゲスト）'}
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ text: { padding: spacing.lg } });
