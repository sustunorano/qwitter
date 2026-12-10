# 05. 機能の作り方（具体例）

「投稿カードを表示する」→「ボタンを押して何かする」へ進める流れを、既存コードを例に説明します。

## 0. まず既存コードを読む

最初は ① 匿名投稿を例に、この3ファイルを上から読んでみましょう。

1. [`src/app/(tabs)/index.tsx`](../src/app/(tabs)/index.tsx) … 画面。ダミーデータを一覧で出している
2. [`src/features/posts/PostCard.tsx`](../src/features/posts/PostCard.tsx) … 1件分の見た目
3. [`src/features/posts/types.ts`](../src/features/posts/types.ts) … データの形

## 1. 見た目を変えてみる（練習）

`PostCard.tsx` の `fontSize.lg` を `fontSize.xl` に変えて保存 → スマホの文字が大きくなれば成功です。

## 2. 新しい画面を追加する（例：投稿の作成画面）

`src/app/` に `post-new.tsx` を作ります。

```tsx
import { Text } from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';

export default function PostNewScreen() {
  return (
    <ScreenContainer>
      <Text>ここに投稿フォームを作る</Text>
    </ScreenContainer>
  );
}
```

`src/app/_layout.tsx` に登録します。

```tsx
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="post-new" options={{ headerShown: true, title: '投稿する' }} />
</Stack>
```

一覧画面のボタンから移動します。

```tsx
import { router } from 'expo-router';

<FloatingButton label="投稿する" onPress={() => router.push('/post-new')} />
```

## 3. ダミーデータから本物のデータへ

1. [docs/03-supabase-setup.md](03-supabase-setup.md) の準備ができていること
2. `features/<機能>/api.ts` を作り、データ取得の関数を書く

   ```ts
   import { supabase } from '@/lib/supabase';

   export async function fetchPosts() {
     const { data, error } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
     if (error) throw error;
     return data;
   }
   ```
3. 画面で `mockPosts` の代わりに `fetchPosts()` の結果を使う（`useEffect` / `useState` を使います）
4. 不要になった `mockData.ts` を削除

## 4. 作業が終わったら

- [ ] `npm run typecheck` と `npm run lint` が通る
- [ ] スマホ（Expo Go）で実際に動かした
- [ ] 該当の `docs/features/*.md` の TODO にチェックを付けた
- [ ] Pull Request を出した（[手順](02-git-github-guide.md)）

## 困ったときの調べ方

- Expo Router（画面遷移）：https://docs.expo.dev/router/introduction/
- React Native の部品（View, Text など）：https://reactnative.dev/docs/components-and-apis
- Supabase：https://supabase.com/docs
- AI（ChatGPT / Gemini など）にエラー文とコードを貼って質問するのも有効です。ただし**秘密のキーは貼らない**こと。
