import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

import type { AuthServiceResult, SignUpProfile } from './types';

const MOCK_PROFILE_STORAGE_KEY = 'qwitter:mock-sign-up-profile';
const MOCK_VERIFICATION_CODE = '123456';

/**
 * 認証処理を画面から分離したサービス層。
 * Supabase未設定時は開発用モックに切り替わります。
 * モック認証コードは開発専用で、本番環境では必ずSupabaseを設定してください。
 */
export const authService = {
  isMockMode: !isSupabaseConfigured,

  async sendVerificationCode(email: string): Promise<AuthServiceResult> {
    if (!isSupabaseConfigured) {
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true };
    } catch {
      return { success: false, message: '通信に失敗しました。時間をおいて再度お試しください。' };
    }
  },

  async verifyCode(email: string, code: string): Promise<AuthServiceResult> {
    if (!isSupabaseConfigured) {
      return code === MOCK_VERIFICATION_CODE
        ? { success: true }
        : { success: false, message: '認証コードが正しくありません。' };
    }

    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'email',
      });

      if (error) {
        return {
          success: false,
          message: '認証コードを確認できませんでした。再送してお試しください。',
        };
      }

      return { success: true };
    } catch {
      return { success: false, message: '通信に失敗しました。時間をおいて再度お試しください。' };
    }
  },

  async createProfile(profile: SignUpProfile, password: string): Promise<AuthServiceResult> {
    if (!isSupabaseConfigured) {
      try {
        await AsyncStorage.setItem(MOCK_PROFILE_STORAGE_KEY, JSON.stringify(profile));
        return { success: true };
      } catch {
        return { success: false, message: 'プロフィールを端末に保存できませんでした。' };
      }
    }

    try {
      const gradeValue: Record<SignUpProfile['grade'], number | null> = {
        '1年': 1,
        '2年': 2,
        '3年': 3,
        '4年': 4,
        '修士（M1/M2）': 5,
        博士: 6,
        その他: null,
      };

      const { error: metadataError } = await supabase.auth.updateUser({
        password,
        data: {
          account_name: profile.accountName,
          avatar_id: profile.avatarId,
          grade_label: profile.grade,
          faculty: profile.faculty === '未回答' ? null : profile.faculty,
          gender: profile.gender,
          terms_accepted_at: profile.termsAcceptedAt,
        },
      });

      if (metadataError) {
        return { success: false, message: 'プロフィール情報を保存できませんでした。' };
      }

      // 現行schema.sqlのprofilesテーブルに合わせて保存します。
      // genderとavatar_idなどは現行テーブルに列がないためauth.user_metadataに保持します。
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        return {
          success: false,
          message: '認証情報を取得できませんでした。もう一度お試しください。',
        };
      }

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        nickname: profile.accountName,
        faculty: profile.faculty === '未回答' ? null : profile.faculty,
        grade: gradeValue[profile.grade],
        is_verified: true,
      });

      if (profileError) {
        return {
          success: false,
          message:
            '認証は完了しましたが、プロフィールの保存に失敗しました。profilesテーブルとRLS設定を確認してください。',
        };
      }

      return { success: true };
    } catch {
      return { success: false, message: '通信に失敗しました。時間をおいて再度お試しください。' };
    }
  },
};
