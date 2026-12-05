# 冰月淵 BingYueYuan Website

> 我哋 冰月淵 遊戲群組嘅官方網站 —— 打機、識朋友、屬於我哋自己嘅地方。
> The official website of the 冰月淵 gaming community — games, friends, our own space on the web.

![status](https://img.shields.io/badge/status-in%20development-yellow)
![backend](https://img.shields.io/badge/backend-Supabase-3ECF8E?logo=supabase)

---

## 📖 關於 About

冰月淵 係一班朋友組成嘅遊戲群組，主要玩：

| 遊戲 Game | 備註 Notes |
|---|---|
| 🏆 王者榮耀 Honor of Kings | 主力隊伍 Main team |
| 🎯 Valorant | |
| 💣 CS2 | |

呢個網站俾成員：

- 睇隊伍同成員資料
- 驗證身份（會員驗證）
- 將自己嘅遊戲帳號 / 遊戲名同網站帳號連結
- 搵隊友一齊開黑

---

## ✨ 功能 Features

- [x] 群組介紹頁面
- [ ] 會員登入 / 註冊（Supabase Auth）
- [ ] 會員驗證（管理員審批）
- [ ] 遊戲帳號連結（王者榮耀 / Valorant / CS2 遊戲名、段位）
- [ ] 王者榮耀戰隊頁面（成員、位置、常用英雄）
- [ ] 連結 Discord 伺服器

> ✅ = 已完成　⬜ = 開發中 / 計劃中

---

## 🛠 技術 Tech Stack

| 部分 | 用咩 |
|---|---|
| 前端 Frontend | `<!-- 填返：例如 HTML/CSS/JS、React、Next.js -->` |
| 後端 / 資料庫 Backend / DB | [Supabase](https://supabase.com)（PostgreSQL + Auth） |
| 部署 Hosting | `<!-- 填返：例如 GitHub Pages、Vercel、Netlify -->` |

---

## 🚀 點樣喺自己部機跑 Getting Started

### 1. Clone 個 repo

```bash
git clone https://github.com/<your-username>/BingYueYuan-website.git
cd BingYueYuan-website
```

### 2. 設定 Supabase

1. 去 [supabase.com](https://supabase.com) 開一個 project
2. 喺 **Project Settings → API** 攞 `Project URL` 同 `anon public key`
3. 喺 project 根目錄開一個 `.env` 檔：

```env
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

> ⚠️ **千祈唔好**將 `.env` 或者 `service_role` key push 上 GitHub！記得加 `.env` 落 `.gitignore`。

### 3. 安裝 & 運行

```bash
# 如果用 npm（例如 React / Next.js）
npm install
npm run dev
```

> 如果係純 HTML，直接開 `index.html` 或者用 VS Code 嘅 Live Server 就得。

---

## 🗄 資料庫結構 Database

| Table | 用途 | 主要欄位 |
|---|---|---|
| `profiles` | 會員資料 | `id`（對應 `auth.users`）、`display_name`、`discord_name`、`is_verified`、`role` |
| `game_accounts` | 遊戲帳號 | `id`、`user_id`、`game`（hok / valorant / cs2）、`ign`、`rank` |

> 記得喺 Supabase 開 **Row Level Security (RLS)**，等會員只可以改自己嘅資料。

---

## 📁 檔案結構 Project Structure

```
BingYueYuan-website/
├── README.md
├── .env            # 自己開，唔好 commit
└── ...             # 填返你嘅資料夾
```

---

## 👥 王者榮耀戰隊 My Honor of Kings Team

| 遊戲名 IGN | 位置 Role | 常用英雄 Main Heroes |
|---|---|---|
| `<!-- 隊員 1 -->` | 對抗路 Clash Lane | |
| `<!-- 隊員 2 -->` | 打野 Jungle | |
| `<!-- 隊員 3 -->` | 中路 Mid Lane | |
| `<!-- 隊員 4 -->` | 發育路 Farm Lane | |
| `<!-- 隊員 5 -->` | 遊走 Roaming | |

---

## 💬 加入我哋 Join Us

- Discord：`<!-- 貼返邀請連結 -->`

---

## 📜 License

`<!-- 例如 MIT，或者寫「私人項目，未經許可唔好轉載」 -->`
