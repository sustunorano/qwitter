import { isSupabaseConfigured, supabase } from '@/lib/supabase';

import type { QwitterRole } from './roles';

type DeveloperLoginResponse = {
  success: boolean;
  role?: Exclude<QwitterRole, 'user'>;
  message?: string;
};

type DeveloperLoginResult =
  | { success: true; role: Exclude<QwitterRole, 'user'> }
  | { success: false; message: string };

/**
 * 開発者ログインはSupabase Edge Functionで認証情報を検証します。
 * 秘密のID・パスワードをアプリ側に保存しないでください。
 */
export const developerAuthService = {
  async login(identifier: string, password: string): Promise<DeveloperLoginResult> {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        message: '開発者ログインにはSupabaseの接続設定が必要です。',
      };
    }

    try {
      const { data: anonymousData, error: anonymousError } =
        await supabase.auth.signInAnonymously();

      if (anonymousError || !anonymousData.user) {
        return {
          success: false,
          message:
            '開発者セッションを開始できませんでした。Supabaseの匿名認証設定を確認してください。',
        };
      }

      const { data, error } = await supabase.functions.invoke<DeveloperLoginResponse>(
        'developer-login',
        {
          body: { identifier: identifier.trim().toLowerCase(), password },
        },
      );

      if (error || !data || !data.success) {
        await supabase.auth.signOut();
        return {
          success: false,
          message: data?.message ?? '開発者IDまたはパスワードが正しくありません。',
        };
      }

      if (data.role !== 'owner' && data.role !== 'developer') {
        await supabase.auth.signOut();
        return {
          success: false,
          message: '開発者権限を確認できませんでした。',
        };
      }

      const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();

      if (refreshError || !refreshed.session) {
        await supabase.auth.signOut();
        return {
          success: false,
          message: '開発者セッションを更新できませんでした。もう一度お試しください。',
        };
      }

      return { success: true, role: data.role };
    } catch {
      await supabase.auth.signOut();
      return {
        success: false,
        message: '通信に失敗しました。時間をおいて再度お試しください。',
      };
    }

  },
};
