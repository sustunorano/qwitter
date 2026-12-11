import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { FloatingButton } from '@/components/FloatingButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { EventCard } from '@/features/events/EventCard';
import { supabase } from '@/lib/supabase';
import { colors, spacing } from '@/constants/theme';

/**
 * ⑤ お出かけ・メンバー募集（ごはん・旅行・スポーツの仲間募集）
 * 担当：（ここに担当者の名前を書く）
 * 仕様メモ：docs/features/events.md
 */

export type EventCategory = 'すべて' | 'ごはん' | '旅行' | 'スポーツ' | 'その他';

export type EventItem = {
  id: string;
  title: string;
  category?: string;
  date_text?: string;
  location?: string;
  description?: string;
  created_at?: string;
  user_id?: string;
};

const CATEGORIES: EventCategory[] = ['すべて', 'ごはん', '旅行', 'スポーツ', 'その他'];

export default function EventsScreen() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('すべて');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 新規募集モーダル用の状態
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<EventCategory, 'すべて'>>('ごはん');
  const [dateText, setDateText] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 1. 募集一覧をSupabaseから取得
  const fetchEvents = useCallback(async () => {
    try {
      let query = supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });

      if (selectedCategory !== 'すべて') {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;
      if (error) throw error;
      setEvents(data ?? []);
    } catch (error: any) {
      console.error('募集一覧の取得エラー:', error.message);
      Alert.alert('エラー', '募集情報の読み込みに失敗しました。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };

  // 2. 新規メンバー募集をSupabaseに投稿
  const handleCreateEvent = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('入力エラー', '募集タイトルを入力してください。');
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.from('events').insert([
        {
          title: trimmedTitle,
          category,
          ...(dateText.trim() ? { date_text: dateText.trim() } : {}),
          ...(location.trim() ? { location: location.trim() } : {}),
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(user?.id ? { user_id: user.id } : {}),
        },
      ]);

      if (error) throw error;

      setTitle('');
      setDateText('');
      setLocation('');
      setDescription('');
      setModalVisible(false);
      await fetchEvents();
    } catch (error: any) {
      console.error('募集投稿エラー:', error.message);
      Alert.alert('エラー', '募集の投稿に失敗しました。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      {/* カテゴリ絞り込みバー（ごはん / 旅行 / スポーツ） */}
      <View style={styles.filterRow}>
        {CATEGORIES.map((item) => {
          const active = selectedCategory === item;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => {
                setLoading(true);
                setSelectedCategory(item);
              }}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EventCard event={item} />}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <Text style={styles.emptyText}>該当する募集はまだありません</Text>
          }
        />
      )}

      <FloatingButton
        label="メンバーを募集する"
        onPress={() => setModalVisible(true)}
      />

      {/* 新規募集モーダル */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => !submitting && setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                disabled={submitting}
              >
                <Text style={styles.cancelText}>キャンセル</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>仲間を募集する</Text>
              <TouchableOpacity
                onPress={handleCreateEvent}
                disabled={!title.trim() || submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <Text
                    style={[
                      styles.submitText,
                      (!title.trim() || submitting) && styles.disabledText,
                    ]}
                  >
                    募集する
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* カテゴリ選択 */}
            <View style={styles.categorySelectRow}>
              {(['ごはん', '旅行', 'スポーツ', 'その他'] as const).map((cat) => {
                const selected = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.categoryOption, selected && styles.categoryOptionActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        selected && styles.categoryOptionTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              style={styles.input}
              placeholder="タイトル（例：今夜伊都周辺でごはん行ける人！）"
              value={title}
              onChangeText={setTitle}
              maxLength={80}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="日時（例：12/12 18:30〜 / 春休み）"
              value={dateText}
              onChangeText={setDateText}
              maxLength={80}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="場所・エリア（例：九大学研都市駅 / 糸島方面）"
              value={location}
              onChangeText={setLocation}
              maxLength={80}
              editable={!submitting}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="募集人数や条件、詳細を書いてください"
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={500}
              editable={!submitting}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#EFEFEF',
  },
  filterChipActive: {
    backgroundColor: '#8B0000',
  },
  filterText: {
    fontSize: 13,
    color: '#333333',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: 96,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: spacing.lg,
    opacity: 0.6,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalCard: {
    backgroundColor: colors?.surface ?? '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelText: {
    fontSize: 14,
    opacity: 0.7,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
  },
  disabledText: {
    opacity: 0.35,
  },
  categorySelectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    alignItems: 'center',
  },
  categoryOptionActive: {
    backgroundColor: '#8B0000',
    borderColor: '#8B0000',
  },
  categoryOptionText: {
    fontSize: 13,
    color: '#333333',
  },
  categoryOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
});
