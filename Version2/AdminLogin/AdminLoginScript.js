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

fillGameSelect(document.getElementById("matchGame"), false);
fillGameSelect(document.getElementById("eventGame"), false);
document.getElementById("matchDate").valueAsDate = new Date();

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

    loadAdminMatches();
    loadAdminEvents();
}

// ---------- 内战记录 ----------
matchForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const blueTeam = parseNames(document.getElementById("blueTeam").value);
    const redTeam = parseNames(document.getElementById("redTeam").value);
    const mvp = document.getElementById("mvp").value.trim();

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
        played_on: document.getElementById("matchDate").value,
        game: document.getElementById("matchGame").value,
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
    document.getElementById("mvp").value = "";
    document.getElementById("matchNote").value = "";
    loadAdminMatches();
});

async function loadAdminMatches() {
    const { data, error } = await db
        .from("matches")
        .select("*")
        .order("played_on", { ascending: false })
        .order("id", { ascending: false })
        .limit(30);

    if (error) {
        showError(statusEl, error);
        return;
    }

    // 将所有玩家名放入 MVP 建议
    const names = new Set();
    data.forEach(m => [...m.blue_team, ...m.red_team].forEach(n => names.add(n)));
    playerNames.innerHTML = [...names].map(n => `<option value="${escapeHtml(n)}">`).join("");

    adminMatchBody.innerHTML = "";
    for (const m of data) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${formatDate(m.played_on)}</td>
            <td>${escapeHtml(m.game)}</td>
            <td class="winner-${m.winner}">${m.winner === "blue" ? "🔵 蓝方" : "🔴 红方"}</td>
            <td>${escapeHtml(m.mvp || "-")}</td>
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
