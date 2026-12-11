-- プロフィール情報を本人だけが取得・作成・更新できるようにします。
-- Supabase Dashboard の SQL Editor で一度だけ実行してください。

alter table public.profiles enable row level security;

drop policy if exists "本人のプロフィールを閲覧" on public.profiles;
create policy "本人のプロフィールを閲覧"
on public.profiles
for select
to authenticated
using (id = auth.uid());

drop policy if exists "本人のプロフィールを作成" on public.profiles;
create policy "本人のプロフィールを作成"
on public.profiles
for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "本人のプロフィールを更新" on public.profiles;
create policy "本人のプロフィールを更新"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());
