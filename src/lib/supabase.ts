import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

/**
 * Supabase（データベース＋ログイン機能）への接続口です。
 * 他のファイルからは `import { supabase } from '@/lib/supabase'` で使います。
 *
 * 接続情報は .env ファイル（Gitに上げない）から読み込みます。
 * 手順は docs/03-supabase-setup.md を見てください。
 *
 * ※ まだ画面からは使っていません。バックエンド担当が使い始めます。
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = supabaseUrl !== '' && supabaseAnonKey !== '';

export const supabase = createClient(
  // 未設定でもアプリが起動できるよう、仮のURLを入れておく
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'dummy-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
