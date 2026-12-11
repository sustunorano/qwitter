import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChipSelect } from '@/components/Form';
import { colors, fontSize, spacing } from '@/constants/theme';
import { confirmDialog, notify } from '@/lib/dialog';
import type { CurrentUser } from '@/lib/mockUsers';
import { applyForOfficial, reviewOfficial, setOfficialStatus } from '../api';
import {
  availableReviewActions,
  canApplyForOfficial,
  canManageClub,
  canReviewOfficial,
  type OfficialReviewAction,
} from '../permissions';
import {
  officialLabel,
  verificationLabel,
  type ClubListItem,
  type OfficialStatus,
  type RequestableOfficialType,
} from '../types';

const TYPE_OPTIONS: { value: RequestableOfficialType; label: string }[] = [
  { value: 'official_club', label: officialLabel.official_club },
  { value: 'official_circle', label: officialLabel.official_circle },
];

const ACTION_TEXT: Record<
  OfficialReviewAction,
  { label: string; confirm: string; variant: 'primary' | 'secondary' | 'danger' }
> = {
  approve: { label: '承認（バッジ付与）', confirm: '承認して公認バッジを付与しますか？', variant: 'primary' },
  reject: { label: '申請を却下', confirm: 'この公認申請を却下しますか？', variant: 'secondary' },
  revoke: { label: '公認を解除', confirm: '公認バッジを解除します。よろしいですか？', variant: 'danger' },
};

/**
 * 大学公認申請・審査パネル（仕様書 4-3, 5）。
 * - 団体代表：公認申請（公認部活／公認サークルの種別を選択して送信）
 * - 運営管理者：申請の承認・却下、および公認バッジの直接付与・変更・解除
 */
export function OfficialPanel({
  club,
  user,
  onChanged,
}: {
  club: ClubListItem;
  user: CurrentUser | null;
  onChanged: () => void;
}) {
  const [type, setType] = useState<RequestableOfficialType | null>(club.verificationRequestType);
  const [busy, setBusy] = useState(false);

  const isManager = canManageClub(user, club.myRole);
  const isReviewer = canReviewOfficial(user);
  if (!isManager && !isReviewer) return null;

  const run = async (task: () => Promise<void>, doneMessage: string) => {
    setBusy(true);
    try {
      await task();
      notify(doneMessage);
      onChanged();
    } catch (e) {
      notify('実行できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const apply = () => {
    if (!type) {
      notify('種別を選んでください', '大学公認部活か大学公認サークルかを選んでから申請してください。');
      return;
    }
    return run(() => applyForOfficial(user, club.id, type), '公認申請を送信しました。');
  };

  const review = async (action: OfficialReviewAction) => {
    const meta = ACTION_TEXT[action];
    const ok = await confirmDialog(meta.label, meta.confirm, meta.label, action === 'revoke');
    if (!ok) return;
    await run(() => reviewOfficial(user, club.id, action), '公認ステータスを更新しました。');
  };

  const changeDirect = async (target: OfficialStatus) => {
    const label = target === 'none' ? '公認を解除' : `「${officialLabel[target]}」に変更`;
    const ok = await confirmDialog(
      label,
      `この団体の公認ステータスを「${officialLabel[target]}」に変更しますか？`,
      '変更する',
      target === 'none',
    );
    if (!ok) return;
    await run(() => setOfficialStatus(user, club.id, target), '公認ステータスを変更しました。');
  };

  const reviewActions = isReviewer ? availableReviewActions(club) : [];
  const requestLabel = club.verificationRequestType ? officialLabel[club.verificationRequestType] : '';

  return (
    <Card>
      <Text style={styles.title}>大学公認ステータス</Text>
      <Text style={styles.line}>
        現在：{officialLabel[club.officialStatus]}
        {club.verificationRequestStatus !== 'none'
          ? ` ／ 申請状況：${verificationLabel[club.verificationRequestStatus]}${requestLabel ? `（${requestLabel}）` : ''}`
          : ''}
      </Text>

      {isManager && club.verificationRequestStatus === 'pending' ? (
        <Text style={styles.hint}>現在審査中です。運営管理者の承認をお待ちください。</Text>
      ) : null}
      {isManager && club.verificationRequestStatus === 'rejected' && club.officialStatus === 'none' ? (
        <Text style={styles.hint}>前回の申請は却下されました。種別を選んで再申請できます。</Text>
      ) : null}

      {canApplyForOfficial(user, club.myRole, club) ? (
        <View style={styles.block}>
          <ChipSelect label="申請する公認種別" options={TYPE_OPTIONS} value={type} onChange={setType} />
          <Button label="公認を申請する" onPress={apply} loading={busy} />
        </View>
      ) : null}

      {isReviewer ? (
        <View style={styles.adminBox}>
          <Text style={styles.adminLabel}>運営管理者パネル（公認審査・変更・解除）</Text>
          {reviewActions.length > 0 ? (
            <View style={styles.row}>
              {reviewActions.map((action) => (
                <Button
                  key={action}
                  label={ACTION_TEXT[action].label}
                  variant={ACTION_TEXT[action].variant}
                  onPress={() => review(action)}
                  disabled={busy}
                />
              ))}
            </View>
          ) : null}
          <View style={styles.row}>
            {club.officialStatus !== 'official_club' ? (
              <Button
                label="公認部活を付与"
                variant="secondary"
                onPress={() => changeDirect('official_club')}
                disabled={busy}
              />
            ) : null}
            {club.officialStatus !== 'official_circle' ? (
              <Button
                label="公認サークルを付与"
                variant="secondary"
                onPress={() => changeDirect('official_circle')}
                disabled={busy}
              />
            ) : null}
          </View>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  line: { color: colors.text, fontSize: fontSize.md },
  hint: { color: colors.textSub, fontSize: fontSize.sm },
  block: { gap: spacing.sm, marginTop: spacing.sm },
  adminBox: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  adminLabel: { color: '#B45309', fontSize: fontSize.sm, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
