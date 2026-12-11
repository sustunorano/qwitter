import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { developerAuthService } from '@/features/auth/developerAuthService';
import { isDeveloperIdentifier } from '@/features/auth/validation';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin() {
    const normalizedIdentifier = identifier.trim().toLowerCase();

    if (!normalizedIdentifier || !password) {
      setErrorMessage('メールアドレス（または開発者ID）とパスワードを入力してください。');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      if (isDeveloperIdentifier(normalizedIdentifier)) {
        const result = await developerAuthService.login(normalizedIdentifier, password);
        setIsLoading(false);

        if (!result.success) {
          setErrorMessage(result.message);
          return;
        }

        router.replace('/(tabs)');
        return;
      }

      if (!isSupabaseConfigured) {
        setIsLoading(false);
        setErrorMessage('通常ログインにはSupabaseの接続設定が必要です。');
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedIdentifier,
        password,
      });

      setIsLoading(false);

      if (error) {
        setErrorMessage('メールアドレスまたはパスワードを確認してください。');
        return;
      }

      router.replace('/(tabs)');
    } catch {
      setIsLoading(false);
      setErrorMessage('通信に失敗しました。時間をおいて再度お試しください。');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoMark}>
              <Ionicons name="chatbubbles" size={26} color={colors.surface} />
            </View>
            <Text style={styles.brand}>Qwitter</Text>
            <Text style={styles.title}>おかえりなさい</Text>
            <Text style={styles.subtitle}>九大生のための、つながる場所。</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>メールアドレス / 開発者ID</Text>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              onChangeText={setIdentifier}
              placeholder="大学メールアドレスまたは開発者ID"
              placeholderTextColor={colors.textSub}
              style={styles.input}
              value={identifier}
            />

            <Text style={styles.label}>パスワード</Text>
            <TextInput
              autoCapitalize="none"
              onChangeText={setPassword}
              placeholder="パスワード"
              placeholderTextColor={colors.textSub}
              secureTextEntry
              style={styles.input}
              value={password}
            />

            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              disabled={isLoading}
              onPress={handleLogin}
              style={({ pressed }) => [
                styles.primaryButton,
                isLoading && styles.disabledButton,
                pressed && styles.pressed,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.primaryButtonText}>ログイン</Text>
              )}
            </Pressable>

            <Text style={styles.developerHint}>
              開発者は、管理者から配布された専用IDとパスワードを入力してください。
            </Text>
          </View>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>まだアカウントを持っていない？</Text>
            <Pressable onPress={() => router.push('/signup')}>
              <Text style={styles.signupLink}>新規登録</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoMark: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginBottom: spacing.sm,
  },
  brand: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
    marginTop: spacing.lg,
  },
  subtitle: {
    color: colors.textSub,
    fontSize: fontSize.md,
    marginTop: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.surface,
    fontSize: fontSize.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  primaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
  developerHint: {
    color: colors.textSub,
    fontSize: fontSize.sm,
    lineHeight: 18,
    textAlign: 'center',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  signupText: {
    color: colors.textSub,
    fontSize: fontSize.sm,
  },
  signupLink: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
});
