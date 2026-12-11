import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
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
import { AvatarPicker } from '@/features/auth/components/AvatarPicker';
import { ChoiceChips } from '@/features/auth/components/ChoiceChips';
import { authService } from '@/features/auth/authService';
import {
  ACCOUNT_NAME_MAX_LENGTH,
  countCharacters,
  normalizeAccountName,
  normalizeUniversityEmail,
  validateAccountName,
  validatePassword,
  validateUniversityEmail,
  validateVerificationCode,
} from '@/features/auth/validation';
import {
  FACULTY_OPTIONS,
  GENDER_OPTIONS,
  GRADE_OPTIONS,
  type AvatarPresetId,
  type Faculty,
  type Gender,
  type Grade,
  type SignUpProfile,
} from '@/features/auth/types';

const RESEND_SECONDS = 60;

type Step = 1 | 2;

export default function SignUpScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [avatarId, setAvatarId] = useState<AvatarPresetId>('blue');
  const [accountName, setAccountName] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [grade, setGrade] = useState<Grade>('1年');
  const [faculty, setFaculty] = useState<Faculty>('未回答');
  const [gender, setGender] = useState<Gender>('回答しない');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [codeError, setCodeError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const normalizedEmail = useMemo(() => normalizeUniversityEmail(email), [email]);
  const accountNameLength = countCharacters(accountName);

  useEffect(() => {
    if (resendSeconds <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setResendSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [resendSeconds]);

  async function handleSendCode() {
    const validationError = validateUniversityEmail(email);
    setEmailError(validationError ?? '');
    setNotice('');
    setCodeError('');

    if (validationError) {
      return;
    }

    setIsSending(true);
    const result = await authService.sendVerificationCode(normalizedEmail);
    setIsSending(false);

    if (!result.success) {
      setEmailError(result.message ?? '認証コードを送信できませんでした。');
      return;
    }

    setEmail(normalizedEmail);
    setResendSeconds(RESEND_SECONDS);
    setNotice(
      authService.isMockMode
        ? '開発モードです。テスト用コード 123456 を入力してください。'
        : '認証コードを送信しました。メールを確認してください。',
    );
  }

  async function handleVerifyCode() {
    const validationError = validateVerificationCode(code);
    setCodeError(validationError ?? '');
    setNotice('');

    if (validationError) {
      return;
    }

    setIsVerifying(true);
    const result = await authService.verifyCode(normalizedEmail, code);
    setIsVerifying(false);

    if (!result.success) {
      setCodeError(result.message ?? '認証に失敗しました。');
      return;
    }

    setVerifiedEmail(normalizedEmail);
    setStep(2);
  }

  async function handleCreateAccount() {
    const nameError = validateAccountName(accountName);
    if (nameError) {
      setProfileError(nameError);
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setProfileError(passwordError);
      return;
    }

    if (password !== passwordConfirmation) {
      setProfileError('確認用パスワードが一致しません。');
      return;
    }

    if (!termsAccepted) {
      setProfileError('利用規約に同意してください。');
      return;
    }

    const profile: SignUpProfile = {
      email: verifiedEmail,
      avatarId,
      accountName: normalizeAccountName(accountName),
      grade,
      faculty,
      gender,
      termsAcceptedAt: new Date().toISOString(),
    };

    setIsCreating(true);
    setProfileError('');
    const result = await authService.createProfile(profile, password);
    setIsCreating(false);

    if (!result.success) {
      setProfileError(result.message ?? 'アカウントを作成できませんでした。');
      return;
    }

    setNotice('アカウントを作成しました！');
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoMark}>
              <Ionicons name="chatbubbles" size={25} color={colors.surface} />
            </View>
            <Text style={styles.brand}>Qwitter</Text>
            <Text style={styles.heading}>九大生のための、つながる場所。</Text>
            <Text style={styles.description}>大学メールで認証して、アカウントを作成しよう。</Text>
          </View>

          <View style={styles.stepRow}>
            <StepBadge number={1} label="大学メール認証" active={step === 1} complete={step === 2} />
            <View style={styles.stepLine} />
            <StepBadge number={2} label="プロフィール設定" active={step === 2} complete={false} />
          </View>

          {step === 1 ? (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>大学メールを認証</Text>
              <Text style={styles.sectionDescription}>
                九州大学の学生用メールアドレスに認証コードを送信します。
              </Text>

              <FieldLabel text="大学メールアドレス" />
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                onChangeText={(value) => {
                  setEmail(value);
                  setEmailError('');
                  setResendSeconds(0);
                  setCode('');
                }}
                placeholder="例：taro@s.kyushu-u.ac.jp"
                placeholderTextColor={colors.textSub}
                style={styles.input}
                value={email}
              />
              {emailError ? <ErrorText text={emailError} /> : null}

              <Pressable
                disabled={isSending || resendSeconds > 0}
                onPress={handleSendCode}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  (isSending || resendSeconds > 0) && styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                {isSending ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <Text style={styles.secondaryButtonText}>
                    {resendSeconds > 0 ? `再送信まで ${resendSeconds} 秒` : '認証コードを送信'}
                  </Text>
                )}
              </Pressable>

              <View style={styles.divider} />
              <FieldLabel text="認証コード（6桁）" />
              <TextInput
                keyboardType="number-pad"
                maxLength={6}
                onChangeText={(value) => {
                  setCode(value.replace(/[^0-9]/g, '').slice(0, 6));
                  setCodeError('');
                }}
                placeholder="000000"
                placeholderTextColor={colors.textSub}
                style={[styles.input, styles.codeInput]}
                value={code}
              />
              {codeError ? <ErrorText text={codeError} /> : null}
              {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}

              <PrimaryButton
                label="次へ"
                loading={isVerifying}
                onPress={handleVerifyCode}
              />
              <Text style={styles.privacyText}>
                メールアドレスは九大生確認のために使用し、プロフィールや投稿には表示しません。
              </Text>
            </View>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>プロフィールを設定</Text>
              <Text style={styles.sectionDescription}>Qwitterで使う名前やアイコンを決めましょう。</Text>

              <AvatarPicker value={avatarId} onChange={setAvatarId} />

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <FieldLabel text="アカウント名" required />
                  <Text style={styles.counter}>{accountNameLength}/{ACCOUNT_NAME_MAX_LENGTH}</Text>
                </View>
                <TextInput
                  maxLength={60}
                  onChangeText={(value) => {
                    setAccountName(value);
                    setProfileError('');
                  }}
                  placeholder="例：伊都のねこ、芸工の住人"
                  placeholderTextColor={colors.textSub}
                  style={styles.input}
                  value={accountName}
                />
                <Text style={styles.helperText}>2〜15文字。あとから変更できます。</Text>
              </View>

              <View style={styles.fieldGroup}>
                <FieldLabel text="パスワード（ログイン用）" required />
                <TextInput
                  autoCapitalize="none"
                  onChangeText={(value) => {
                    setPassword(value);
                    setProfileError('');
                  }}
                  placeholder="8文字以上"
                  placeholderTextColor={colors.textSub}
                  secureTextEntry
                  style={styles.input}
                  value={password}
                />
              </View>

              <View style={styles.fieldGroup}>
                <FieldLabel text="パスワード（確認）" required />
                <TextInput
                  autoCapitalize="none"
                  onChangeText={(value) => {
                    setPasswordConfirmation(value);
                    setProfileError('');
                  }}
                  placeholder="もう一度入力"
                  placeholderTextColor={colors.textSub}
                  secureTextEntry
                  style={styles.input}
                  value={passwordConfirmation}
                />
              </View>

              <ChoiceChips
                label="学年（必須）"
                options={GRADE_OPTIONS}
                value={grade}
                onChange={setGrade}
              />
              <ChoiceChips
                label="学部（任意）"
                options={FACULTY_OPTIONS}
                value={faculty}
                onChange={setFaculty}
              />
              <ChoiceChips
                label="性別（任意）"
                options={GENDER_OPTIONS}
                value={gender}
                onChange={setGender}
              />

              <View style={styles.reassuranceBox}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
                <Text style={styles.reassuranceText}>
                  学年・学部・性別が投稿に自動表示されることはありません。プロフィール情報は本人だけが取得できるように設定します。
                </Text>
              </View>

              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: termsAccepted }}
                onPress={() => {
                  setTermsAccepted((current) => !current);
                  setProfileError('');
                }}
                style={styles.termsRow}
              >
                <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
                  {termsAccepted ? (
                    <Ionicons name="checkmark" size={16} color={colors.surface} />
                  ) : null}
                </View>
                <Text style={styles.termsText}>利用規約に同意する</Text>
              </Pressable>

              {profileError ? <ErrorText text={profileError} /> : null}
              <PrimaryButton
                label="アカウントを作成して始める"
                loading={isCreating}
                onPress={handleCreateAccount}
              />
              <Pressable onPress={() => setStep(1)} style={styles.backButton}>
                <Text style={styles.backButtonText}>メール認証に戻る</Text>
              </Pressable>
            </View>
          )}

          <Pressable onPress={() => router.replace('/login')} style={styles.backButton}>
            <Text style={styles.backButtonText}>すでにアカウントをお持ちの方はこちら</Text>
          </Pressable>
          <Text style={styles.footerText}>九州大学の学生同士が、安心して交流できる場所に。</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function StepBadge({
  number,
  label,
  active,
  complete,
}: {
  number: number;
  label: string;
  active: boolean;
  complete: boolean;
}) {
  return (
    <View style={styles.stepItem}>
      <View style={[styles.stepCircle, (active || complete) && styles.stepCircleActive]}>
        {complete ? (
          <Ionicons name="checkmark" size={15} color={colors.surface} />
        ) : (
          <Text style={[styles.stepNumber, active && styles.stepNumberActive]}>{number}</Text>
        )}
      </View>
      <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{label}</Text>
    </View>
  );
}

function FieldLabel({ text, required = false }: { text: string; required?: boolean }) {
  return (
    <Text style={styles.fieldLabel}>
      {text}
      {required ? <Text style={styles.required}> *</Text> : null}
    </Text>
  );
}

function ErrorText({ text }: { text: string }) {
  return (
    <Text accessibilityRole="alert" style={styles.errorText}>
      {text}
    </Text>
  );
}

function PrimaryButton({
  label,
  loading,
  onPress,
}: {
  label: string;
  loading: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        loading && styles.disabledButton,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.surface} />
      ) : (
        <Text style={styles.primaryButtonText}>{label}</Text>
      )}
    </Pressable>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoMark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  brand: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  heading: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  description: {
    color: colors.textSub,
    fontSize: fontSize.md,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  stepItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: colors.primary,
  },
  stepNumber: {
    color: colors.textSub,
    fontWeight: '700',
  },
  stepNumberActive: {
    color: colors.surface,
  },
  stepLabel: {
    color: colors.textSub,
    fontSize: 11,
  },
  stepLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  stepLine: {
    width: 55,
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
    marginBottom: 17,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  sectionDescription: {
    color: colors.textSub,
    fontSize: fontSize.md,
    lineHeight: 21,
    marginBottom: spacing.xs,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  required: {
    color: colors.danger,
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
  codeInput: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 8,
    textAlign: 'center',
  },
  secondaryButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.55,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  noticeText: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  primaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  privacyText: {
    color: colors.textSub,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counter: {
    color: colors.textSub,
    fontSize: 12,
  },
  helperText: {
    color: colors.textSub,
    fontSize: 11,
  },
  reassuranceBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  reassuranceText: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    lineHeight: 18,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  termsText: {
    color: colors.text,
    fontSize: fontSize.md,
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  footerText: {
    color: colors.textSub,
    fontSize: 11,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
