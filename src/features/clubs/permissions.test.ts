import { describe, expect, it } from 'vitest';

import { MOCK_USERS } from '@/lib/mockUsers';
import {
  availableReviewActions,
  canApplyForOfficial,
  canContribute,
  canCreateClub,
  canDeleteContent,
  canJoin,
  canLeave,
  canManageClub,
  canReviewOfficial,
} from './permissions';

const user = (key: string) => MOCK_USERS.find((u) => u.key === key)!.user;
const student = user('student-a');
const admin = user('system-admin');
const guest = user('guest');

describe('権限マトリクス（仕様書 5）', () => {
  it('ゲストは閲覧だけ', () => {
    expect(canCreateClub(guest)).toBe(false);
    expect(canJoin(guest, 'none')).toBe(false);
    expect(canContribute(guest, 'none')).toBe(false);
    expect(canManageClub(guest, 'none')).toBe(false);
  });

  it('未所属の学生は所属できるが、投稿・編集はできない', () => {
    expect(canCreateClub(student)).toBe(true);
    expect(canJoin(student, 'none')).toBe(true);
    expect(canContribute(student, 'none')).toBe(false);
    expect(canManageClub(student, 'none')).toBe(false);
  });

  it('一般メンバーは退会・投稿ができるが編集はできない', () => {
    expect(canLeave(student, 'member')).toBe(true);
    expect(canJoin(student, 'member')).toBe(false);
    expect(canContribute(student, 'member')).toBe(true);
    expect(canManageClub(student, 'member')).toBe(false);
  });

  it('代表は退会できず、編集・削除・投稿ができる', () => {
    expect(canLeave(student, 'admin')).toBe(false);
    expect(canManageClub(student, 'admin')).toBe(true);
    expect(canContribute(student, 'admin')).toBe(true);
  });

  it('運営管理者は所属していなくても編集・投稿でき、公認を審査できる', () => {
    expect(canManageClub(admin, 'none')).toBe(true);
    expect(canContribute(admin, 'none')).toBe(true);
    expect(canReviewOfficial(admin)).toBe(true);
    expect(canReviewOfficial(student)).toBe(false);
  });

  it('削除できるのは書いた本人・代表・運営管理者', () => {
    expect(canDeleteContent(student, 'member', student!.id)).toBe(true);
    expect(canDeleteContent(student, 'member', 'other')).toBe(false);
    expect(canDeleteContent(student, 'admin', 'other')).toBe(true);
    expect(canDeleteContent(admin, 'none', 'other')).toBe(true);
  });
});

describe('公認申請・審査', () => {
  const base = { officialStatus: 'none', verificationRequestStatus: 'none' } as const;

  it('代表は未公認で審査中でなければ申請できる', () => {
    expect(canApplyForOfficial(student, 'admin', base)).toBe(true);
    expect(canApplyForOfficial(student, 'admin', { ...base, verificationRequestStatus: 'rejected' })).toBe(true);
  });

  it('審査中・公認済み・代表以外は申請できない', () => {
    expect(canApplyForOfficial(student, 'admin', { ...base, verificationRequestStatus: 'pending' })).toBe(false);
    expect(canApplyForOfficial(student, 'admin', { officialStatus: 'official_club', verificationRequestStatus: 'approved' })).toBe(false);
    expect(canApplyForOfficial(student, 'member', base)).toBe(false);
  });

  it('審査操作は状態によって変わる', () => {
    expect(availableReviewActions({ ...base, verificationRequestStatus: 'pending' })).toEqual(['approve', 'reject']);
    expect(availableReviewActions({ officialStatus: 'official_circle', verificationRequestStatus: 'approved' })).toEqual(['revoke']);
    expect(availableReviewActions(base)).toEqual([]);
  });
});
