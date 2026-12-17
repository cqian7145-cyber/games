begin;
create table if not exists public.mm_seats (
 uid uuid primary key references auth.users(id) on delete cascade,
 hero smallint unique not null check(hero between 0 and 5)
);
create table if not exists public.mm_world (
 id smallint primary key check(id=1),
 rev bigint not null default 0,
 body jsonb
);
insert into public.mm_world(id) values (1) on conflict do nothing;
alter table public.mm_seats enable row level security;
alter table public.mm_world enable row level security;
revoke all on public.mm_seats,public.mm_world from public,anon,authenticated;
grant select on public.mm_seats to service_role;
grant select,update on public.mm_world to service_role;
insert into storage.buckets(id,name,public) values('manmen-images','manmen-images',false) on conflict(id) do nothing;
commit;
-- 在 Authentication 创建六个用户后，逐个绑定，谨慎核对 UID。
-- insert into public.mm_seats(uid,hero) values ('替换为真实的用户 UUID',0);
-- 0 浩然酒中仙（管理员） 1 王一博 2 陈思睿 3 乔辞哥 4 马师 5 黄诗祺

