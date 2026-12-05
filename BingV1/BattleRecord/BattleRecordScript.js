"use strict";

const statusEl = document.getElementById("status");
const sessionList = document.getElementById("sessionList");
const gameFilter = document.getElementById("gameFilter");

let allMatches = [];

fillGameSelect(gameFilter, true);
gameFilter.addEventListener("change", render);

// 由 Supabase 攞所有内战记录
async function loadMatches() {
    if (!checkConfig(statusEl)) return;

    const { data, error } = await db.from("matches").select("*");

    if (error) {
        showError(statusEl, error);
        return;
    }

    allMatches = data;
    render();
}

function render() {
    const game = gameFilter.value;
    const matches = game === "all"
        ? allMatches
        : allMatches.filter(m => m.game === game);

    sessionList.innerHTML = "";

    if (matches.length === 0) {
        statusEl.textContent = "暂时未有内战记录";
        statusEl.hidden = false;
        return;
    }

    statusEl.hidden = true;

    for (const session of groupSessions(matches)) {
        sessionList.appendChild(createSession(session));
    }
}

// 一场内战（淘汰赛 + 决赛）
function createSession(s) {
    const section = document.createElement("section");
    section.className = "session";

    const champion = s.final && s.final.champion;

    let html = `
        <header class="session-header">
            <h2>📅 ${formatDate(s.date)}</h2>
            <span class="game-tag">${escapeHtml(s.game)}</span>
            ${champion ? `<span class="champion-tag">🏆 冠军：${escapeHtml(champion.name)}</span>` : ""}
        </header>
    `;

    // ----- 淘汰赛 -----
    if (s.groups.length > 0) {
        const finalists = s.final ? s.final.teams.map(t => t.name) : null;

        html += `<h3 class="stage-title">⚔️ 淘汰赛 <span>普通模式 · 胜场前两名进决赛</span></h3>`;
        html += standingsTable(s.standings, finalists);
        html += s.groups.map(m => matchCard(m, "淘汰赛")).join("");
    }

    // ----- 决赛 -----
    if (s.finals.length > 0) {
        const [a, b] = s.final.teams;

        html += `<h3 class="stage-title">👑 决赛 <span>普通模式 → BP模式 → 随机英雄</span></h3>`;

        if (a && b) {
            html += `
                <div class="series">
                    <span class="${champion && champion.name === a.name ? "series-win" : ""}">${escapeHtml(a.name)}</span>
                    <strong>${a.wins} : ${b.wins}</strong>
                    <span class="${champion && champion.name === b.name ? "series-win" : ""}">${escapeHtml(b.name)}</span>
                </div>
            `;
        }

        html += s.finals.map((m, i) => matchCard(m, `第 ${i + 1} 局`)).join("");
    }

    section.innerHTML = html;
    return section;
}

// 淘汰赛积分榜
function standingsTable(standings, finalists) {
    const rows = standings.map((t, i) => {
        // 有决赛记录就睇边两队入咗决赛，未有就暂时当前两名
        const advanced = finalists ? finalists.includes(t.name) : i < 2;
        return `
            <tr class="${advanced ? "advanced" : ""}">
                <td>${i + 1}</td>
                <td><strong>${escapeHtml(t.name)}</strong></td>
                <td>${t.played}</td>
                <td>${t.wins}</td>
                <td>${t.losses}</td>
                <td>${advanced ? `<span class="advance-tag">${finalists ? "晋级决赛" : "晋级区"}</span>` : ""}</td>
            </tr>
        `;
    }).join("");

    return `
        <div class="table-wrap standings">
            <table>
                <thead>
                    <tr><th>#</th><th>队伍</th><th>场</th><th>胜</th><th>负</th><th></th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

// 一局对战卡
function matchCard(match, label) {
    const blueWin = match.winner === "blue";
    const modeClass = "mode-" + MODES.indexOf(match.mode);

    return `
        <article class="match-card">
            <header>
                <span class="match-label">${escapeHtml(label)}</span>
                <span class="mode-tag ${modeClass}">${escapeHtml(match.mode || "普通模式")}</span>
            </header>

            <div class="teams">
                ${teamHtml("blue", teamName(match, "blue"), match.blue_team, blueWin)}
                <div class="vs">VS</div>
                ${teamHtml("red", teamName(match, "red"), match.red_team, !blueWin)}
            </div>

            ${match.mvp || match.note ? `
            <footer>
                ${match.mvp ? `<span class="mvp">⭐ MVP：${escapeHtml(match.mvp)}</span>` : ""}
                ${match.note ? `<div>📝 ${escapeHtml(match.note)}</div>` : ""}
            </footer>` : ""}
        </article>
    `;
}

function teamHtml(side, name, players, isWinner) {
    const icon = side === "blue" ? "🔵" : "🔴";
    const list = players.map(p => `<li>${escapeHtml(p)}</li>`).join("");
    return `
        <div class="team ${side} ${isWinner ? "win" : ""}">
            <h4>${icon} ${escapeHtml(name)}
                <span class="result ${isWinner ? "win" : "lose"}">${isWinner ? "胜" : "负"}</span>
            </h4>
            <ul>${list}</ul>
        </div>
    `;
}

loadMatches();
