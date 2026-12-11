import { UNIVERSITY_EMAIL_DOMAIN } from './types';

export const ACCOUNT_NAME_MIN_LENGTH = 2;
export const ACCOUNT_NAME_MAX_LENGTH = 15;

export function normalizeUniversityEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateUniversityEmail(value: string): string | null {
  const email = normalizeUniversityEmail(value);

  if (!email) {
    return '大学メールアドレスを入力してください。';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'メールアドレスの形式を確認してください。';
  }

  if (!email.endsWith(UNIVERSITY_EMAIL_DOMAIN)) {
    return '九州大学の学生用メール（@s.kyushu-u.ac.jp）のみ登録できます。';
  }

  return null;
}

export function validateVerificationCode(value: string): string | null {
  if (!/^\d{6}$/.test(value)) {
    return '認証コードは半角数字6桁で入力してください。';
  }

  return null;
}

export function normalizeAccountName(value: string): string {
  return value.trim();
}

export function countCharacters(value: string): number {
  return Array.from(value).length;
}

export function validateAccountName(value: string): string | null {
  const name = normalizeAccountName(value);
  const length = countCharacters(name);

  if (!name) {
    return 'アカウント名を入力してください。';
  }

  if (length < ACCOUNT_NAME_MIN_LENGTH || length > ACCOUNT_NAME_MAX_LENGTH) {
    return 'アカウント名は2〜15文字で入力してください。';
  }

  return null;
}

export function isDeveloperIdentifier(value: string): boolean {
  return value.trim().toLowerCase().endsWith('@qwitter.dev');
}

export function validatePassword(value: string): string | null {
  if (value.length < 8) {
    return 'パスワードは8文字以上で設定してください。';
  }

  if (value.length > 72) {
    return 'パスワードは72文字以内で設定してください。';
  }

  return null;
}
