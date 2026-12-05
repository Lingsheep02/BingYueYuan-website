// =============================================
//  冰月渊 - Supabase 设定 + 共用功能
//  每一页都会用到呢个档案
// =============================================
"use strict";

// 👉 去 Supabase → Project Settings → API，复制以下两样贴入嚟
const SUPABASE_URL = "https://mqvgteakditxeepyqwea.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4n0knJqj9NC8ZZA1G_yQ1Q_lUA8B0JJ";
// ⚠️ 只可以用 anon / publishable key，千祈唔好贴 service_role key！

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 游戏列表（想加游戏就喺度加）
const GAMES = ["王者荣耀", "Valorant", "CS2", "其他"];

// 检查有冇填好 config
function checkConfig(statusEl) {
    if (SUPABASE_URL.includes("YOUR-PROJECT") || SUPABASE_ANON_KEY.includes("YOUR-ANON-KEY")) {
        statusEl.textContent = "⚠️ 请先喺 config.js 填写 Supabase URL 同 anon key";
        statusEl.classList.add("error");
        statusEl.hidden = false;
        return false;
    }
    return true;
}

// 显示错误
function showError(statusEl, error) {
    console.error(error);
    statusEl.textContent = "出错：" + (error.message || error);
    statusEl.classList.add("error");
    statusEl.hidden = false;
}

// 防止有人喺名入面写 HTML 搞破坏
function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// 将游戏放入 <select>
function fillGameSelect(selectEl, includeAll) {
    if (includeAll) {
        selectEl.add(new Option("全部游戏", "all"));
    }
    for (const game of GAMES) {
        selectEl.add(new Option(game, game));
    }
}

// 日期格式：2026-12-04
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("zh-CN", {
        year: "numeric", month: "2-digit", day: "2-digit"
    });
}

// 日期 + 时间格式：2026/12/04 周五 20:00
function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString("zh-CN", {
        year: "numeric", month: "2-digit", day: "2-digit",
        weekday: "short", hour: "2-digit", minute: "2-digit"
    });
}
