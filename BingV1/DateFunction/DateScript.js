"use strict";

const statusEl = document.getElementById("status");
const upcomingSection = document.getElementById("upcomingSection");
const pastSection = document.getElementById("pastSection");
const upcomingList = document.getElementById("upcomingList");
const pastList = document.getElementById("pastList");

async function loadEvents() {
    if (!checkConfig(statusEl)) return;

    const { data, error } = await db
        .from("events")
        .select("*")
        .order("event_at", { ascending: true });

    if (error) {
        showError(statusEl, error);
        return;
    }

    if (data.length === 0) {
        statusEl.textContent = "暂时未有活动";
        return;
    }

    statusEl.hidden = true;

    const now = new Date();
    const upcoming = data.filter(e => new Date(e.event_at) >= now);
    const past = data.filter(e => new Date(e.event_at) < now).reverse().slice(0, 20);

    for (const e of upcoming) upcomingList.appendChild(createEvent(e, false));
    for (const e of past) pastList.appendChild(createEvent(e, true));

    upcomingSection.hidden = upcoming.length === 0;
    pastSection.hidden = past.length === 0;
}

// 计仲有几耐
function countdownText(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    const days = Math.round((target - today) / 86400000);

    if (days === 0) return "今日！";
    if (days === 1) return "听日";
    return `仲有 ${days} 日`;
}

function createEvent(event, isPast) {
    const date = new Date(event.event_at);
    const div = document.createElement("div");
    div.className = "event" + (isPast ? " past" : "");

    div.innerHTML = `
        <div class="event-date">
            <div class="day">${date.getDate()}</div>
            <div class="month">${date.getFullYear()}年${date.getMonth() + 1}月</div>
        </div>
        <div class="event-info">
            <h3>
                ${escapeHtml(event.title)}
                ${isPast ? "" : `<span class="countdown">${countdownText(date)}</span>`}
            </h3>
            <div class="event-meta">
                🕗 ${formatDateTime(event.event_at)}
                ${event.game ? " · 🎮 " + escapeHtml(event.game) : ""}
            </div>
            ${event.description ? `<p class="event-desc">${escapeHtml(event.description)}</p>` : ""}
        </div>
    `;
    return div;
}

loadEvents();
