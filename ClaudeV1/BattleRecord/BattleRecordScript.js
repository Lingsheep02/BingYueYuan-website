"use strict";

const statusEl = document.getElementById("status");
const matchList = document.getElementById("matchList");
const gameFilter = document.getElementById("gameFilter");

let allMatches = [];

fillGameSelect(gameFilter, true);
gameFilter.addEventListener("change", render);

// 由 Supabase 攞所有内战记录
async function loadMatches() {
    if (!checkConfig(statusEl)) return;

    const { data, error } = await db
        .from("matches")
        .select("*")
        .order("played_on", { ascending: false })
        .order("id", { ascending: false });

    if (error) {
        showError(statusEl, error);
        return;
    }

    allMatches = data;
    render();
}

// 显示记录
function render() {
    const game = gameFilter.value;
    const matches = game === "all"
        ? allMatches
        : allMatches.filter(m => m.game === game);

    matchList.innerHTML = "";

    if (matches.length === 0) {
        statusEl.textContent = "暂时未有内战记录";
        statusEl.hidden = false;
        return;
    }

    statusEl.hidden = true;

    for (const match of matches) {
        matchList.appendChild(createMatchCard(match));
    }
}

// 整一张对战卡
function createMatchCard(match) {
    const blueWin = match.winner === "blue";

    const card = document.createElement("article");
    card.className = "match-card";
    card.innerHTML = `
        <header>
            <span class="match-date">${formatDate(match.played_on)}</span>
            <span class="game-tag">${escapeHtml(match.game)}</span>
        </header>

        <div class="teams">
            ${teamHtml("blue", "🔵 蓝方", match.blue_team, blueWin)}
            <div class="vs">VS</div>
            ${teamHtml("red", "🔴 红方", match.red_team, !blueWin)}
        </div>

        ${match.mvp || match.note ? `
        <footer>
            ${match.mvp ? `<span class="mvp">⭐ MVP：${escapeHtml(match.mvp)}</span>` : ""}
            ${match.note ? `<div>📝 ${escapeHtml(match.note)}</div>` : ""}
        </footer>` : ""}
    `;
    return card;
}

function teamHtml(side, title, players, isWinner) {
    const list = players.map(p => `<li>${escapeHtml(p)}</li>`).join("");
    return `
        <div class="team ${side} ${isWinner ? "win" : ""}">
            <h3>${title}
                <span class="result ${isWinner ? "win" : "lose"}">${isWinner ? "胜" : "负"}</span>
            </h3>
            <ul>${list}</ul>
        </div>
    `;
}

loadMatches();
