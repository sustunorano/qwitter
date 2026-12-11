import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ChipSelect, TextField } from '@/components/Form';
import { colors, fontSize, radius, spacing } from '@/constants/theme';
import { notify } from '@/lib/dialog';
import { todayKey, toDateKey } from '../calendar';
import { EVENT_TYPES, eventTypeLabel, type EventType } from '../types';
import { eventSchema, validate, type EventInput, type FieldErrors } from '../validation';

const EVENT_TYPE_OPTIONS = EVENT_TYPES.map((value) => ({ value, label: eventTypeLabel[value] }));

function addDays(baseKey: string, delta: number): string {
  const [y, m, d] = baseKey.split('-').map(Number);
  const next = new Date(y, (m || 1) - 1, (d || 1) + delta);
  if (Number.isNaN(next.getTime())) return todayKey();
  return toDateKey(next.getFullYear(), next.getMonth() + 1, next.getDate());
}

/** 団体詳細の「イベント・カレンダー」タブからイベントを新規登録するモーダル。 */
export function EventFormModal({
  visible,
  initialDate,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  initialDate?: string | null;
  onClose: () => void;
  onSubmit: (input: EventInput) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState(initialDate ?? todayKey());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<EventType>('welcome');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setTitle('');
    setStartTime('');
    setEndTime('');
    setLocation('');
    setEventType('welcome');
    setDescription('');
    setErrors({});
    onClose();
  };

  const handleSubmit = async () => {
    const result = validate(eventSchema, {
      title,
      eventDate,
      startTime,
      endTime,
      location,
      eventType,
      description,
    });
    setErrors(result.ok ? {} : result.errors);
    if (!result.ok) return;

    setSubmitting(true);
    try {
      await onSubmit(result.value);
      resetAndClose();
    } catch (e) {
      notify('イベントを登録できませんでした', e instanceof Error ? e.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={resetAndClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={resetAndClose} accessibilityRole="button" accessibilityLabel="閉じる">
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>イベントを登録</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField
            label="タイトル"
            required
            value={title}
            onChangeText={setTitle}
            maxLength={100}
            error={errors.title}
            placeholder="例：新歓体験練習会"
          />

          <View style={styles.dateGroup}>
            <TextField
              label="開催日（YYYY-MM-DD）"
              required
              value={eventDate}
              onChangeText={setEventDate}
              error={errors.eventDate}
              placeholder="2026-04-15"
            />
            <View style={styles.quickRow}>
              <Pressable style={styles.quickChip} onPress={() => setEventDate(todayKey())}>
                <Text style={styles.quickText}>今日</Text>
              </Pressable>
              <Pressable style={styles.quickChip} onPress={() => setEventDate(addDays(eventDate, 1))}>
                <Text style={styles.quickText}>+1日</Text>
              </Pressable>
              <Pressable style={styles.quickChip} onPress={() => setEventDate(addDays(eventDate, 7))}>
                <Text style={styles.quickText}>+1週間</Text>
              </Pressable>
            </View>
          </View>

          <ChipSelect
            label="イベント種別"
            required
            options={EVENT_TYPE_OPTIONS}
            value={eventType}
            onChange={setEventType}
            error={errors.eventType}
          />

          <View style={styles.timeRow}>
            <View style={styles.timeField}>
              <TextField
                label="開始時刻（任意）"
                value={startTime}
                onChangeText={setStartTime}
                error={errors.startTime}
                placeholder="18:00"
              />
            </View>
            <View style={styles.timeField}>
              <TextField
                label="終了時刻（任意）"
                value={endTime}
                onChangeText={setEndTime}
                error={errors.endTime}
                placeholder="20:00"
              />
            </View>
          </View>

          <TextField
            label="場所（任意）"
            value={location}
            onChangeText={setLocation}
            maxLength={100}
            error={errors.location}
            placeholder="例：伊都キャンパス 体育館"
          />

          <TextField
            label="詳細説明（任意）"
            value={description}
            onChangeText={setDescription}
            maxLength={1000}
            multiline
            error={errors.description}
            placeholder="持ち物、参加方法、初心者歓迎などの案内"
          />

          <Button label="イベントを登録する" onPress={handleSubmit} loading={submitting} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 56,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  dateGroup: { gap: spacing.xs },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  quickChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  quickText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  timeRow: { flexDirection: 'row', gap: spacing.md },
  timeField: { flex: 1 },
});
