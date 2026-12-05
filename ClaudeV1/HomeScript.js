// Helps catch errors in the code
"use strict";

// Get references to the HTML elements
const welcomeText = document.getElementById("welcomeText");
const battleRecordBt = document.getElementById("BattleRecordBt");
const rankingBt = document.getElementById("RankingBt");
const dateBt = document.getElementById("DateBt");
const rulesBt = document.getElementById("RulesBt");
const adminLoginBt = document.getElementById("AdminLoginBt");
const nextEvent = document.getElementById("nextEvent");

welcomeText.addEventListener("click", function () {
    welcomeText.textContent = "欢迎探索冰月渊！";
});

battleRecordBt.addEventListener("click", () => {
    window.location.href = "BattleRecord/BattleRecordIndex.html";
});

rankingBt.addEventListener("click", () => {
    window.location.href = "Ranking/RankingIndex.html";
});

dateBt.addEventListener("click", () => {
    window.location.href = "DateFunction/DateIndex.html";
});

rulesBt.addEventListener("click", () => {
    window.location.href = "Rules/RulesIndex.html";
});

adminLoginBt.addEventListener("click", () => {
    window.location.href = "AdminLogin/AdminLoginIndex.html";
});

nextEvent.addEventListener("click", () => {
    window.location.href = "DateFunction/DateIndex.html";
});

// 显示下一场活动
async function loadNextEvent() {
    if (SUPABASE_URL.includes("YOUR-PROJECT")) return;   // 未填 config 就唔显示

    const { data, error } = await db
        .from("events")
        .select("*")
        .gte("event_at", new Date().toISOString())
        .order("event_at", { ascending: true })
        .limit(1);

    if (error || !data || data.length === 0) return;

    const event = data[0];
    nextEvent.innerHTML = `
        <div class="label">📅 下一场活动</div>
        <div class="title">${escapeHtml(event.title)}</div>
        <div>${formatDateTime(event.event_at)}</div>
    `;
    nextEvent.hidden = false;
}

loadNextEvent();
