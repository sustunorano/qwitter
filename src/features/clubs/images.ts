import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { toError } from '@/lib/supabaseError';

/** 画像の上限と形式（仕様書 4-5：JPG/PNG/WebP、フロント側でリサイズまたは上限5MB制限） */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_WEB_DIMENSION = 1400;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const BUCKET = 'club-images';

export type PickedImage = {
  uri: string; // 端末またはブラウザ上の画像URI（プレビュー表示にも使える）
  mimeType: string;
};

/** 画像の形式とサイズを調べる。問題があれば日本語メッセージを返し、なければ null。 */
export function checkImage(mimeType: string, byteLength: number): string | null {
  if (!ALLOWED_TYPES.includes(mimeType)) return '画像は JPG / PNG / WebP のみ使えます。';
  if (byteLength > MAX_IMAGE_BYTES) return '画像のサイズは5MB以下にしてください。';
  return null;
}

/** Webブラウザ上で大きな画像を長辺1400px以内にリサイズして容量を抑える。 */
async function resizeOnWebIfNeeded(uri: string, mimeType: string): Promise<PickedImage> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return { uri, mimeType };
  }
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_WEB_DIMENSION / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ uri, mimeType });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outMime = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(outMime, 0.82);
      resolve({ uri: dataUrl, mimeType: outMime });
    };
    img.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
    img.src = uri;
  });
}

function guessMimeType(uri: string): string {
  const dataUri = /^data:([^;]+);/.exec(uri);
  if (dataUri) return dataUri[1];
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

/** 端末またはPCから写真を1枚選ぶ。キャンセルされたら null。 */
export async function pickImage(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: false,
    quality: 0.7,
  });
  if (result.canceled || result.assets.length === 0) return null;
  const asset = result.assets[0];
  const mimeType = asset.mimeType ?? guessMimeType(asset.uri);
  if (!ALLOWED_TYPES.includes(mimeType)) {
    throw new Error('画像は JPG / PNG / WebP のみ使えます。');
  }

  const resized = await resizeOnWebIfNeeded(asset.uri, mimeType);
  if (Platform.OS !== 'web' && asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
    throw new Error('画像のサイズは5MB以下にしてください。');
  }
  return resized;
}

/**
 * 選んだ画像を保存してURLを返す。
 * - Supabase設定済み：Supabase Storage（club-images バケット）へアップロードして公開URLを返す
 * - Supabase未設定（モック動作時）：リサイズ済みの画像URI（Data URL等）をそのまま返す
 */
export async function uploadImage(image: PickedImage, folder: string): Promise<string> {
  const response = await fetch(image.uri);
  const data = await response.arrayBuffer();
  const problem = checkImage(image.mimeType, data.byteLength);
  if (problem) throw new Error(problem);

  if (!isSupabaseConfigured) {
    return image.uri;
  }

  const ext = EXTENSIONS[image.mimeType] ?? 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, data, { contentType: image.mimeType });
  if (error) throw toError(error);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
