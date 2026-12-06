"use strict";

// ---------- HTML elements ----------
const statusEl = document.getElementById("status");
const loginForm = document.getElementById("loginForm");
const loginBt = document.getElementById("loginBt");
const loginMsg = document.getElementById("loginMsg");
const logoutBt = document.getElementById("logoutBt");
const adminPanel = document.getElementById("adminPanel");
const welcomeMsg = document.getElementById("welcomeMsg");

const matchForm = document.getElementById("matchForm");
const matchMsg = document.getElementById("matchMsg");
const eventForm = document.getElementById("eventForm");
const eventMsg = document.getElementById("eventMsg");

const adminMatchBody = document.getElementById("adminMatchBody");
const adminEventBody = document.getElementById("adminEventBody");
const playerNames = document.getElementById("playerNames");
const teamNames = document.getElementById("teamNames");

const matchDate = document.getElementById("matchDate");
const matchGame = document.getElementById("matchGame");
const matchStage = document.getElementById("matchStage");
const matchMode = document.getElementById("matchMode");
const modeHint = document.getElementById("modeHint");
const blueName = document.getElementById("blueName");
const redName = document.getElementById("redName");
const blueTeamInput = document.getElementById("blueTeam");
const redTeamInput = document.getElementById("redTeam");

let adminMatches = [];   // 最近嘅记录（用嚟自动填）

fillGameSelect(matchGame, false);
fillGameSelect(document.getElementById("eventGame"), false);
STAGES.forEach(stage => matchStage.add(new Option(stage, stage)));
MODES.forEach(mode => matchMode.add(new Option(mode, mode)));
matchDate.valueAsDate = new Date();

// ---------- 赛制：自动揀模式 ----------
// 淘汰赛 = 普通模式；决赛 第1局普通 → 第2局BP → 第3局随机英雄
function autoMode() {
    if (matchStage.value === "淘汰赛") {
        matchMode.value = "普通模式";
        modeHint.textContent = "淘汰赛用普通模式";
        return;
    }

    const finalsSoFar = adminMatches.filter(m =>
        m.stage === "决赛" && m.played_on === matchDate.value && m.game === matchGame.value
    ).length;

    const gameNo = finalsSoFar + 1;
    matchMode.value = MODES[Math.min(finalsSoFar, MODES.length - 1)];
    modeHint.textContent = gameNo <= 3 ? `决赛第 ${gameNo} 局` : "决赛已经打咗 3 局";
}

matchStage.addEventListener("change", autoMode);
matchDate.addEventListener("change", autoMode);
matchGame.addEventListener("change", autoMode);

// ---------- 同一日打过嘅队名 → 自动填队员 ----------
function autoFillRoster(nameInput, textarea) {
    const name = nameInput.value.trim();
    if (!name || textarea.value.trim() !== "") return;

    const found = adminMatches.find(m =>
        m.played_on === matchDate.value && m.game === matchGame.value &&
        (m.blue_name === name || m.red_name === name)
    );
    if (!found) return;

    textarea.value = (found.blue_name === name ? found.blue_team : found.red_team).join("\n");
}

blueName.addEventListener("change", () => autoFillRoster(blueName, blueTeamInput));
redName.addEventListener("change", () => autoFillRoster(redName, redTeamInput));

// ---------- 小工具 ----------
function setMessage(el, text, isError) {
    el.textContent = text;
    el.className = "message " + (isError ? "error" : "ok");
}

// 将「每行一个名 / 逗号分开」变成 array
function parseNames(text) {
    return text
        .split(/[\n,，、]/)
        .map(name => name.trim())
        .filter(name => name !== "");
}

// ---------- 登录 / 登出 ----------
async function init() {
    if (!checkConfig(statusEl)) return;

    const { data } = await db.auth.getSession();
    if (data.session) {
        await enterAdmin(data.session.user);
    } else {
        loginForm.hidden = false;
    }
}

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginBt.disabled = true;
    setMessage(loginMsg, "登录中…", false);

    const { data, error } = await db.auth.signInWithPassword({
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    });

    loginBt.disabled = false;

    if (error) {
        setMessage(loginMsg, "电邮或密码错误", true);
        return;
    }

    await enterAdmin(data.user);
});

logoutBt.addEventListener("click", async () => {
    await db.auth.signOut();
    window.location.reload();
});

// 检查呢个账号系咪管理员
async function enterAdmin(user) {
    const { data, error } = await db
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error || !data) {
        await db.auth.signOut();
        loginForm.hidden = false;
        setMessage(loginMsg, "呢个账号唔系管理员", true);
        return;
    }

    loginForm.hidden = true;
    adminPanel.hidden = false;
    logoutBt.hidden = false;
    welcomeMsg.textContent = "👋 欢迎，" + user.email;
    document.getElementById("currentEmail").textContent = user.email;

    await loadAdminMatches();
    autoMode();
    loadAdminEvents();
}

// ---------- 内战记录 ----------
matchForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const blueTeam = parseNames(blueTeamInput.value);
    const redTeam = parseNames(redTeamInput.value);
    const blue = blueName.value.trim();
    const red = redName.value.trim();
    const mvp = document.getElementById("mvp").value.trim();

    if (blue === red) {
        setMessage(matchMsg, "两队唔可以同一个队名", true);
        return;
    }

    if (blueTeam.length === 0 || redTeam.length === 0) {
        setMessage(matchMsg, "两边都要有玩家", true);
        return;
    }

    const sameName = blueTeam.find(name => redTeam.includes(name));
    if (sameName) {
        setMessage(matchMsg, `「${sameName}」唔可以同时喺两队`, true);
        return;
    }

    if (mvp && !blueTeam.includes(mvp) && !redTeam.includes(mvp)) {
        setMessage(matchMsg, "MVP 一定要系其中一个玩家", true);
        return;
    }

    const { error } = await db.from("matches").insert({
        played_on: matchDate.value,
        game: matchGame.value,
        stage: matchStage.value,
        mode: matchMode.value,
        blue_name: blue,
        red_name: red,
        blue_team: blueTeam,
        red_team: redTeam,
        winner: document.getElementById("winner").value,
        mvp: mvp || null,
        note: document.getElementById("matchNote").value.trim() || null
    });

    if (error) {
        setMessage(matchMsg, "保存失败：" + error.message, true);
        return;
    }

    setMessage(matchMsg, "✅ 已保存", false);
    blueName.value = "";
    redName.value = "";
    blueTeamInput.value = "";
    redTeamInput.value = "";
    document.getElementById("mvp").value = "";
    document.getElementById("matchNote").value = "";
    await loadAdminMatches();
    autoMode();
});

async function loadAdminMatches() {
    const { data, error } = await db
        .from("matches")
        .select("*")
        .order("played_on", { ascending: false })
        .order("id", { ascending: false })
        .limit(100);

    if (error) {
        showError(statusEl, error);
        return;
    }

    adminMatches = data;

    // 将所有玩家名 / 队名放入建议
    const names = new Set();
    const teams = new Set();
    data.forEach(m => {
        [...m.blue_team, ...m.red_team].forEach(n => names.add(n));
        if (m.blue_name) teams.add(m.blue_name);
        if (m.red_name) teams.add(m.red_name);
    });
    playerNames.innerHTML = [...names].map(n => `<option value="${escapeHtml(n)}">`).join("");
    teamNames.innerHTML = [...teams].map(n => `<option value="${escapeHtml(n)}">`).join("");

    adminMatchBody.innerHTML = "";
    for (const m of data) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${formatDate(m.played_on)}</td>
            <td>${escapeHtml(m.game)}</td>
            <td>${escapeHtml(m.stage || "淘汰赛")}<br><span class="hint">${escapeHtml(m.mode || "普通模式")}</span></td>
            <td>${escapeHtml(teamName(m, "blue"))} vs ${escapeHtml(teamName(m, "red"))}</td>
            <td class="winner-${m.winner}">${escapeHtml(teamName(m, m.winner))}</td>
            <td><button class="btn red small">删除</button></td>
        `;
        row.querySelector("button").addEventListener("click", () => deleteRow("matches", m.id, loadAdminMatches));
        adminMatchBody.appendChild(row);
    }
}

// ---------- 活动 ----------
eventForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const { error } = await db.from("events").insert({
        title: document.getElementById("eventTitle").value.trim(),
        event_at: new Date(document.getElementById("eventAt").value).toISOString(),
        game: document.getElementById("eventGame").value,
        description: document.getElementById("eventDesc").value.trim() || null
    });

    if (error) {
        setMessage(eventMsg, "保存失败：" + error.message, true);
        return;
    }

    setMessage(eventMsg, "✅ 已保存", false);
    eventForm.reset();
    loadAdminEvents();
});

async function loadAdminEvents() {
    const { data, error } = await db
        .from("events")
        .select("*")
        .order("event_at", { ascending: false });

    if (error) {
        showError(statusEl, error);
        return;
    }

    adminEventBody.innerHTML = "";
    for (const ev of data) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${formatDateTime(ev.event_at)}</td>
            <td>${escapeHtml(ev.title)}</td>
            <td>${escapeHtml(ev.game || "-")}</td>
            <td><button class="btn red small">删除</button></td>
        `;
        row.querySelector("button").addEventListener("click", () => deleteRow("events", ev.id, loadAdminEvents));
        adminEventBody.appendChild(row);
    }
}

// ---------- 账号设定：改密码 ----------
const passwordForm = document.getElementById("passwordForm");
const passwordMsg = document.getElementById("passwordMsg");

passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
        setMessage(passwordMsg, "两次输入嘅密码唔一样", true);
        return;
    }

    const { error } = await db.auth.updateUser({ password: newPassword });

    if (error) {
        setMessage(passwordMsg, "更改失败：" + error.message, true);
        return;
    }

    passwordForm.reset();
    setMessage(passwordMsg, "✅ 密码已更改，下次用新密码登录", false);
});

// ---------- 账号设定：改电邮 ----------
const emailForm = document.getElementById("emailForm");
const emailMsg = document.getElementById("emailMsg");

emailForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newEmail = document.getElementById("newEmail").value.trim();

    const { data, error } = await db.auth.updateUser({ email: newEmail });

    if (error) {
        setMessage(emailMsg, "更改失败：" + error.message, true);
        return;
    }

    emailForm.reset();

    // 如果 Supabase 关咗电邮确认，会即刻生效；否则要撳确认电邮
    if (data.user && data.user.email === newEmail) {
        document.getElementById("currentEmail").textContent = newEmail;
        welcomeMsg.textContent = "👋 欢迎，" + newEmail;
        setMessage(emailMsg, "✅ 电邮已更改，下次用新电邮登录", false);
    } else {
        setMessage(emailMsg, "📧 已寄出确认电邮，撳入面条连结先会生效", false);
    }
});

// ---------- 删除 ----------
async function deleteRow(table, id, reload) {
    if (!confirm("确定要删除？删除咗就冇得返转头")) return;

    const { error } = await db.from(table).delete().eq("id", id);
    if (error) {
        alert("删除失败：" + error.message);
        return;
    }
    reload();
}

init();
