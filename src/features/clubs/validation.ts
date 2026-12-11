import { z } from 'zod';

import { CLUB_CATEGORIES, EVENT_TYPES } from './types';

/**
 * 入力フォームのチェックルール（仕様書の文字数制限など）。
 * 画面では validate() を使うと、項目ごとのエラーメッセージが取れます。
 */

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label}は${max}文字以内で入力してください`)
    .transform((v) => (v === '' ? null : v));

export const clubSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, '団体名を入力してください')
    .max(50, '団体名は50文字以内で入力してください'),
  category: z.enum(CLUB_CATEGORIES, { error: 'カテゴリを選んでください' }),
  summary: z
    .string()
    .trim()
    .min(1, 'ひとこと紹介を入力してください')
    .max(100, 'ひとこと紹介は100文字以内で入力してください'),
  description: optionalText(1000, '詳細説明'),
  schedule: optionalText(100, '活動日時'),
  location: optionalText(100, '活動場所'),
  themeColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable(),
  coverImageUrl: z.string().nullable(),
});
export type ClubInput = z.infer<typeof clubSchema>;

const timeText = z
  .string()
  .trim()
  .refine((v) => v === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), '時刻は 18:00 の形式で入力してください')
  .transform((v) => (v === '' ? null : v));

export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'タイトルを入力してください')
      .max(100, 'タイトルは100文字以内で入力してください'),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '開催日を選んでください'),
    startTime: timeText,
    endTime: timeText,
    location: optionalText(100, '場所'),
    eventType: z.enum(EVENT_TYPES, { error: '種別を選んでください' }),
    description: optionalText(1000, '詳細説明'),
  })
  .refine((v) => !v.startTime || !v.endTime || v.endTime >= v.startTime, {
    path: ['endTime'],
    message: '終了時刻は開始時刻より後にしてください',
  });
export type EventInput = z.infer<typeof eventSchema>;

export const blogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'タイトルを入力してください')
    .max(80, 'タイトルは80文字以内で入力してください'),
  body: z
    .string()
    .trim()
    .min(1, '本文を入力してください')
    .max(2000, '本文は2,000文字以内で入力してください'),
  activityDate: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), '活動日の形式が正しくありません')
    .transform((v) => (v === '' ? null : v)),
  imageUrl: z.string().nullable(),
});
export type BlogPostInput = z.infer<typeof blogPostSchema>;

export type FieldErrors = Record<string, string>;
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

/** スキーマで検証し、項目名 → エラーメッセージ の対応表で返す。 */
export function validate<S extends z.ZodType>(
  schema: S,
  input: unknown,
): ValidationResult<z.output<S>> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, value: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? '_');
    if (!(key in errors)) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
