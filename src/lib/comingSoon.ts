import { Alert, Platform } from 'react-native';

/**
 * 「まだ作っていない機能」のボタンを押したときに出すお知らせ。
 * 機能を実装したら、ボタンの onPress をこの関数から本物の処理に置き換えてください。
 */
export function showComingSoon(featureName: string) {
  const message = `「${featureName}」は現在開発中です。`;
  if (Platform.OS === 'web') {
    window.alert(message);
  } else {
    Alert.alert('準備中', message);
  }
}
