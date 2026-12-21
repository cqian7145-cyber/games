begin;
-- 仅由验证了 mm_seats 的 manmen 服务访问。每个账号/席位一本，多端用 rev 乐观锁。
create table if not exists public.mm_npc_books (
 uid uuid not null references auth.users(id) on delete cascade,
 hero smallint not null check (hero between 0 and 5),
 rev bigint not null check (rev > 0),
 body jsonb not null,
 primary key(uid,hero)
);
alter table public.mm_npc_books enable row level security;
revoke all on public.mm_npc_books from public, anon, authenticated;
grant select, insert, update on public.mm_npc_books to service_role;
commit;
