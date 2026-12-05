"use strict";

const statusEl = document.getElementById("status");
const gameFilter = document.getElementById("gameFilter");
const sortBy = document.getElementById("sortBy");
const rankTable = document.getElementById("rankTable");
const rankBody = document.getElementById("rankBody");

let allMatches = [];

fillGameSelect(gameFilter, true);
gameFilter.addEventListener("change", render);
sortBy.addEventListener("change", render);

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

// 由内战记录计每个玩家嘅成绩
function buildStats(matches) {
    const stats = new Map();

    function getPlayer(name) {
        if (!stats.has(name)) {
            stats.set(name, { name, games: 0, wins: 0, mvp: 0, champs: 0 });
        }
        return stats.get(name);
    }

    for (const match of matches) {
        for (const name of match.blue_team) {
            const p = getPlayer(name);
            p.games++;
            if (match.winner === "blue") p.wins++;
        }
        for (const name of match.red_team) {
            const p = getPlayer(name);
            p.games++;
            if (match.winner === "red") p.wins++;
        }
        if (match.mvp) {
            getPlayer(match.mvp).mvp++;
        }
    }

    // 决赛赢咗嘅队伍，每个队员 +1 冠军
    for (const session of groupSessions(matches)) {
        if (session.final && session.final.champion) {
            for (const name of session.final.champion.players) {
                getPlayer(name).champs++;
            }
        }
    }

    const list = [...stats.values()];
    for (const p of list) {
        p.losses = p.games - p.wins;
        p.rate = p.games > 0 ? p.wins / p.games : 0;
    }
    return list;
}

// 排序：主要 → 胜场 → 胜率
function sortPlayers(players, key) {
    return players.sort((a, b) =>
        (b[key] - a[key]) || (b.champs - a.champs) || (b.wins - a.wins) || (b.rate - a.rate) || (b.games - a.games)
    );
}

function render() {
    const game = gameFilter.value;
    const matches = game === "all"
        ? allMatches
        : allMatches.filter(m => m.game === game);

    const players = sortPlayers(buildStats(matches), sortBy.value);

    rankBody.innerHTML = "";

    if (players.length === 0) {
        statusEl.textContent = "暂时未有数据，等管理员加内战记录啦";
        statusEl.hidden = false;
        rankTable.hidden = true;
        return;
    }

    statusEl.hidden = true;
    rankTable.hidden = false;

    const medals = ["🥇", "🥈", "🥉"];

    players.forEach((p, i) => {
        const percent = Math.round(p.rate * 100);
        const row = document.createElement("tr");
        if (i < 3) row.className = "top" + (i + 1);

        row.innerHTML = `
            <td class="rank">${medals[i] || i + 1}</td>
            <td class="player-name">${escapeHtml(p.name)}</td>
            <td>${p.games}</td>
            <td>${p.wins}</td>
            <td>${p.losses}</td>
            <td>
                <div class="rate-bar">
                    <div class="rate-fill" style="width:${percent}%"></div>
                    <span class="rate-text">${percent}%</span>
                </div>
            </td>
            <td>${p.mvp > 0 ? "⭐ " + p.mvp : "-"}</td>
            <td>${p.champs > 0 ? "🏆 " + p.champs : "-"}</td>
        `;
        rankBody.appendChild(row);
    });
}

loadMatches();
