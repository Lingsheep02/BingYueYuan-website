// =============================================
//  冰月渊 - 赛制设定 + 计分功能
//  淘汰赛：三队轮流打一次（普通模式），胜场前两名进决赛
//  决赛：两队打三局 普通模式 → BP模式 → 随机英雄
// =============================================
"use strict";

const STAGES = ["淘汰赛", "决赛"];
const MODES = ["普通模式", "BP模式", "随机英雄"];
const FINAL_WINS_NEEDED = 2;   // 决赛赢两局就系冠军

// 攞队名（旧记录冇队名就用 蓝方 / 红方）
function teamName(match, side) {
    const name = side === "blue" ? match.blue_name : match.red_name;
    return name || (side === "blue" ? "蓝方" : "红方");
}

function teamPlayers(match, side) {
    return side === "blue" ? match.blue_team : match.red_team;
}

// 将记录按「日期 + 游戏」分做一场场内战
function groupSessions(matches) {
    const map = new Map();

    for (const m of matches) {
        const key = m.played_on + "|" + m.game;
        if (!map.has(key)) {
            map.set(key, { date: m.played_on, game: m.game, groups: [], finals: [] });
        }
        const session = map.get(key);
        if (m.stage === "决赛") {
            session.finals.push(m);
        } else {
            session.groups.push(m);
        }
    }

    const sessions = [...map.values()];
    for (const s of sessions) {
        s.groups.sort((a, b) => a.id - b.id);
        s.finals.sort((a, b) => a.id - b.id);
        s.standings = groupStandings(s.groups);
        s.final = finalResult(s.finals);
    }

    // 最新嘅排最前
    return sessions.sort((a, b) => b.date.localeCompare(a.date) || a.game.localeCompare(b.game));
}

// 淘汰赛积分榜：按胜场排
function groupStandings(matches) {
    const teams = new Map();
    const get = name => {
        if (!teams.has(name)) teams.set(name, { name, played: 0, wins: 0, losses: 0 });
        return teams.get(name);
    };

    for (const m of matches) {
        const winner = get(teamName(m, m.winner));
        const loser = get(teamName(m, m.winner === "blue" ? "red" : "blue"));
        winner.played++;
        winner.wins++;
        loser.played++;
        loser.losses++;
    }

    return [...teams.values()].sort((a, b) => (b.wins - a.wins) || (a.losses - b.losses));
}

// 决赛比分 + 冠军
function finalResult(matches) {
    if (matches.length === 0) return null;

    const teams = new Map();
    for (const m of matches) {
        for (const side of ["blue", "red"]) {
            const name = teamName(m, side);
            if (!teams.has(name)) teams.set(name, { name, wins: 0, players: new Set() });
            teamPlayers(m, side).forEach(p => teams.get(name).players.add(p));
        }
        teams.get(teamName(m, m.winner)).wins++;
    }

    const list = [...teams.values()]
        .map(t => ({ name: t.name, wins: t.wins, players: [...t.players] }))
        .sort((a, b) => b.wins - a.wins);

    const champion = list[0].wins >= FINAL_WINS_NEEDED ? list[0] : null;
    return { teams: list, champion };
}
