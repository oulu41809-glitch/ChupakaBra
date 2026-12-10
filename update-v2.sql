create table signals (id bigint generated always as identity primary key, chat_id bigint not null references chats(id) on delete cascade, from_user uuid not null default auth.uid() references auth.users(id) on delete cascade, kind text not null, payload jsonb, created_at timestamptz default now());
alter table signals enable row level security;
create policy "members read signals" on signals for select to authenticated using (exists (select 1 from chats c where c.id = chat_id and auth.uid() in (c.user_a, c.user_b)));
create policy "members send signals" on signals for insert to authenticated with check (from_user = auth.uid() and exists (select 1 from chats c where c.id = chat_id and auth.uid() in (c.user_a, c.user_b)));
create policy "delete own signals" on signals for delete to authenticated using (from_user = auth.uid());
grant select, insert, delete on signals to authenticated;
alter publication supabase_realtime add table signals;
