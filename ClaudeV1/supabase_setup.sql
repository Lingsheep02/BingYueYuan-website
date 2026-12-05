-- =============================================
--  冰月渊 - Supabase 数据库设定
--  做法：Supabase → SQL Editor → New query → 贴晒入去 → Run
-- =============================================

-- 1. 内战记录
create table if not exists public.matches (
    id          bigint generated always as identity primary key,
    played_on   date   not null default current_date,
    game        text   not null default '王者荣耀',
    blue_team   text[] not null,
    red_team    text[] not null,
    winner      text   not null check (winner in ('blue', 'red')),
    mvp         text,
    note        text,
    created_at  timestamptz not null default now()
);

-- 2. 活动日期
create table if not exists public.events (
    id           bigint generated always as identity primary key,
    event_at     timestamptz not null,
    title        text not null,
    game         text,
    description  text,
    created_at   timestamptz not null default now()
);

-- 3. 管理员名单（只有喺呢度嘅账号先可以改资料）
create table if not exists public.admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

-- 4. 开 Row Level Security（保护资料）
alter table public.matches enable row level security;
alter table public.events  enable row level security;
alter table public.admins  enable row level security;

-- 所有人都可以睇
create policy "anyone can read matches" on public.matches
    for select using (true);

create policy "anyone can read events" on public.events
    for select using (true);

-- 只有管理员可以新增 / 修改 / 删除
create policy "admins manage matches" on public.matches
    for all to authenticated
    using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
    with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

create policy "admins manage events" on public.events
    for all to authenticated
    using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
    with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- 登入咗嘅人只可以睇自己系咪管理员
create policy "users can check own admin row" on public.admins
    for select to authenticated
    using (user_id = auth.uid());

-- 5. 权限
grant select on public.matches, public.events to anon, authenticated;
grant insert, update, delete on public.matches, public.events to authenticated;
grant select on public.admins to authenticated;


-- =============================================
--  6. 将你自己设为管理员
--  先去 Authentication → Users → Add user 开个账号（剔 Auto Confirm User）
--  然后将下面个 email 改做你嘅，再 Run 呢一句
-- =============================================
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'your-email@example.com';
