-- =============================================
--  冰月渊 - 加入赛制（淘汰赛 / 决赛、模式、队名）
--  做法：Supabase → SQL Editor → New query → 贴晒入去 → Run
--  （只需要 run 一次，旧记录会自动当做「淘汰赛 · 普通模式」）
-- =============================================

alter table public.matches
    add column if not exists stage text not null default '淘汰赛'
        check (stage in ('淘汰赛', '决赛')),
    add column if not exists mode text not null default '普通模式'
        check (mode in ('普通模式', 'BP模式', '随机英雄')),
    add column if not exists blue_name text,
    add column if not exists red_name text;
