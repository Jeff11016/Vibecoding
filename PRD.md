# 線上課堂測驗平台 - 產品需求文件 (PRD)

## 1. 產品概述

### 1.1 產品名稱
線上課堂測驗平台 (Online Course Quiz Platform)

### 1.2 產品願景
將 Notion 從單純的筆記工具，升級為系統的資料庫與管理後台。透過 Next.js 與 Vibe Coding，在不手寫複雜代碼的情況下，構建出一個具備**動態出題、即時計分、數據回傳**功能的課堂測驗網站。

### 1.3 核心理念
- **老師端**：零代碼管理 — 直接在 Notion 中出題、管理考卷、查看成績，無需操作網頁後台
- **學生端**：簡潔作答 — 透過密碼進入考試、線上作答、即時查看成績

### 1.4 目標用戶
| 角色 | 描述 | 操作介面 |
|------|------|----------|
| **老師** | 建立考卷、管理題目、查看成績統計 | Notion 資料庫（作為管理後台） |
| **學生** | 輸入密碼進入考試、作答、查看個人成績 | 網頁前端 |

---

## 2. 使用者故事 (User Stories)

### 2.1 學生端

| 編號 | User Story（身為學生，我想要...） | 驗收標準 (Acceptance Criteria) | 優先級 |
|------|------|----------|--------|
| S01 | 進入測驗入口：輸入「考卷密碼」與「基本資料（姓名/學號）」進入測驗 | 1. 密碼需與 `exam_db` 匹配<br>2. 只有 `status` 為「進行中」且在 `start_time` / `end_time` 內的考卷可進入 | P0 |
| S02 | 動態題目加載：看到從 `question_db` 抓取回來的題目與 A/B/C/D 選項 | 1. 題目需根據 `exam_db` 的關聯正確顯示<br>2. UI 元件需使用 Shadcn/ui 的 RadioGroup 或 Card | P0 |
| S03 | 即時自動計分：送出後立即得知正確率 | 1. 前端計算得分邏輯需準確<br>2. 顯示計分結果與答錯題目（可選） | P0 |
| S04 | 成績自動入庫：我的測驗結果（姓名、學號、正確率）自動出現在老師的 Notion | 1. 提交後在 `student_db` 產生一筆 Record<br>2. 該 Record 需關聯回對應的 `exam_db` 頁面 | P0 |

### 2.2 老師端

| 編號 | User Story（身為老師，我想要...） | 驗收標準 (Acceptance Criteria) | 優先級 |
|------|------|----------|--------|
| T01 | 零代碼出題：直接在 Notion `question_db` 增減題目，網頁端同步更新 | 無需重新部署 (Deployment)，重新整理網頁即可抓到新題目 | P0 |
| T02 | 開關測驗狀態：透過 Notion `status` 欄位控制前端網頁的存取權限 | 若狀態為「已結束」，前端顯示「目前非測驗時間」 | P0 |
| T03 | 即時查看成績：學生送出後立即在 Notion 看到正確率 | 1. 數據格式需正確（百分比或數字）<br>2. 建立時間 `created` 需自動記錄 | P0 |

---

## 3. 功能需求

### 3.1 老師端功能（透過 Notion 操作）

#### 3.1.1 考卷管理 (Exam Management)
| 功能 | 描述 | 操作方式 | 優先級 |
|------|------|----------|--------|
| 建立考卷 | 設定考卷標題、密碼、開始/結束時間 | 在 Notion `exam_db` 新增頁面 | P0 |
| 編輯考卷 | 修改考卷資訊與關聯題目 | 直接編輯 Notion 頁面 | P0 |
| 考卷狀態控制 | 管理考卷狀態（草稿/進行中/已結束） | 切換 Notion `status` Select 欄位 | P0 |
| 刪除考卷 | 移除考卷及相關資料 | 在 Notion 中刪除頁面 | P1 |

#### 3.1.2 題目管理 (Question Management)
| 功能 | 描述 | 操作方式 | 優先級 |
|------|------|----------|--------|
| 新增題目 | 建立選擇題（四選一） | 在 Notion `question_db` 新增頁面 | P0 |
| 編輯題目 | 修改題目內容與選項 | 直接編輯 Notion 頁面 | P0 |
| 設定答案 | 指定正確答案 (A/B/C/D) | 選擇 Notion `answer` Select 欄位 | P0 |
| 關聯考卷 | 將題目加入指定考卷 | 設定 Notion Relation 欄位 | P0 |

#### 3.1.3 成績查看
| 功能 | 描述 | 操作方式 | 優先級 |
|------|------|----------|--------|
| 查看學生成績 | 學生提交後自動出現在 `student_db` | 開啟 Notion `student_db` 檢視 | P0 |
| 成績篩選 | 依考卷篩選學生成績 | 使用 Notion Filter/Sort 功能 | P1 |

### 3.2 學生端功能（透過網頁操作）

#### 3.2.1 考試功能
| 功能 | 描述 | 優先級 |
|------|------|--------|
| 密碼驗證 | 輸入考卷密碼，驗證密碼正確且考卷狀態為「進行中」 | P0 |
| 時間驗證 | 檢查當前時間是否在 `start_time` ~ `end_time` 範圍內 | P0 |
| 填寫個人資訊 | 輸入學號、姓名 | P0 |
| 動態載入題目 | 從 Notion API 即時抓取該考卷關聯的題目 | P0 |
| 線上作答 | 使用 Shadcn/ui RadioGroup 元件選擇答案 | P0 |
| 提交答案 | 完成作答後提交，防止重複提交 | P0 |

#### 3.2.2 成績功能
| 功能 | 描述 | 優先級 |
|------|------|--------|
| 即時計分 | 提交後前端立即計算並顯示正確率 | P0 |
| 成績回寫 | 將姓名、學號、正確率、關聯考卷寫入 Notion `student_db` | P0 |
| 答案檢視 | 顯示每題的正確答案與自己的選擇 | P1 |

---

## 4. 資料模型

### 4.1 Notion 資料庫結構

```
┌─────────────────────────────────────────────────────────────────┐
│                          exam_db                                │
├─────────────────────────────────────────────────────────────────┤
│ exam_title    │ 考卷標題 (Title)                                │
│ password      │ 考試密碼 (Rich Text)                            │
│ question_db   │ 關聯題目 (Relation → question_db)               │
│ student_db    │ 關聯學生 (Relation → student_db)                │
│ status        │ 考卷狀態 (Select: 草稿/進行中/已結束)            │
│ start_time    │ 開始時間 (Date)                                 │
│ end_time      │ 結束時間 (Date)                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        question_db                              │
├─────────────────────────────────────────────────────────────────┤
│ question_title│ 題目標題 (Title)                                │
│ question      │ 題目內容 (Rich Text)                            │
│ option_a      │ 選項 A (Rich Text)                              │
│ option_b      │ 選項 B (Rich Text)                              │
│ option_c      │ 選項 C (Rich Text)                              │
│ option_d      │ 選項 D (Rich Text)                              │
│ answer        │ 正確答案 (Select: A/B/C/D)                      │
│ exam_db       │ 關聯考卷 (Relation → exam_db)                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        student_db                               │
├─────────────────────────────────────────────────────────────────┤
│ student_name  │ 學生姓名 (Title)                                │
│ student_number│ 學號 (Rich Text)                                │
│ exam_db       │ 關聯考卷 (Relation → exam_db)                   │
│ accuracy_rate │ 正確率 (Number, %)                              │
│ created       │ 建立時間 (Created Time, 自動產生)               │
└─────────────────────────────────────────────────────────────────┘
```

> **說明**：每位學生每次提交考試，都會在 `student_db` 產生一筆新的 Record（而非更新同一筆），因此同一位學生在不同考卷中會有多筆紀錄，透過 `exam_db` Relation 區分。

### 4.2 資料關聯圖

```mermaid
erDiagram
    exam_db ||--o{ question_db : "contains（包含題目）"
    exam_db ||--o{ student_db : "has（學生作答紀錄）"

    exam_db {
        title exam_title
        rich_text password
        select status
        date start_time
        date end_time
    }

    question_db {
        title question_title
        rich_text question
        rich_text option_a
        rich_text option_b
        rich_text option_c
        rich_text option_d
        select answer
    }

    student_db {
        title student_name
        rich_text student_number
        number accuracy_rate
        created_time created
    }
```

### 4.3 資料流向

```mermaid
flowchart LR
    A[老師在 Notion 出題] --> B[exam_db / question_db]
    B -->|Next.js API Routes 讀取| C[學生網頁顯示題目]
    C -->|學生提交答案| D[Next.js API Routes 寫入]
    D --> E[student_db 新增紀錄]
    E -->|老師在 Notion 查看| F[成績統計]
```

---

## 5. 使用者流程

### 5.1 老師出題與管理流程

```mermaid
flowchart TD
    A[開啟 Notion exam_db] --> B[建立新考卷頁面]
    B --> C[設定標題、密碼、時間]
    C --> D[在 question_db 新增題目]
    D --> E[設定題目 Relation 關聯到考卷]
    E --> F{還要新增題目?}
    F -->|是| D
    F -->|否| G[將考卷 status 改為「進行中」]
    G --> H[將密碼分享給學生]
    H --> I[考試結束後改 status 為「已結束」]
    I --> J[在 student_db 查看成績]
```

### 5.2 學生作答流程

```mermaid
flowchart TD
    A[開啟測驗網頁] --> B[輸入考試密碼]
    B --> C{密碼正確且考卷進行中?}
    C -->|否| D[顯示錯誤訊息]
    D --> B
    C -->|是| E[填寫學號與姓名]
    E --> F[載入題目開始作答]
    F --> G[逐題選擇答案]
    G --> H{全部作答完畢?}
    H -->|否| G
    H -->|是| I[確認提交]
    I --> J[前端計算正確率]
    J --> K[顯示成績與答案對照]
    J --> L[成績寫入 Notion student_db]
```

### 5.3 異常處理流程

| 情境 | 處理方式 |
|------|----------|
| 密碼錯誤 | 顯示「密碼錯誤，請重新輸入」 |
| 考卷狀態非「進行中」 | 顯示「目前非測驗時間」 |
| 不在考試時間範圍內 | 顯示「考試尚未開始」或「考試已結束」 |
| 網路中斷（提交時） | 提示重試，答案暫存於本地 |
| Notion API 錯誤 | 顯示友善錯誤訊息，提示稍後再試 |

---

## 6. 頁面規劃

### 6.1 頁面清單（Next.js App Router）

| 頁面 | 路徑 | 說明 |
|------|------|------|
| 學生入口 | `/` | 輸入考試密碼（首頁即為學生入口） |
| 個人資訊 | `/exam/[id]/info` | 填寫學號、姓名 |
| 考試頁面 | `/exam/[id]/test` | 線上作答頁面 |
| 成績頁面 | `/exam/[id]/result` | 成績與答案檢視 |

> **說明**：老師端不需要網頁介面，所有管理操作直接透過 Notion 完成。

### 6.2 API Routes

| API 路徑 | 方法 | 說明 |
|----------|------|------|
| `/api/exam/verify` | POST | 驗證考試密碼，回傳考卷 ID |
| `/api/exam/[id]/questions` | GET | 取得考卷關聯題目（不含答案） |
| `/api/exam/[id]/submit` | POST | 提交答案、計算成績、寫入 Notion |

> **重要**：所有 Notion API 呼叫都透過 Next.js API Routes 執行，API Key 保存在伺服器端環境變數中，不會暴露給前端。

### 6.3 頁面線框圖

#### 學生入口（首頁）
```
┌────────────────────────────────────────┐
│           線上課堂測驗平台              │
│                                        │
│       ┌──────────────────────┐        │
│       │   請輸入考試密碼      │        │
│       └──────────────────────┘        │
│                                        │
│            [ 進入考試 ]                │
│                                        │
│       密碼錯誤時顯示紅色提示            │
└────────────────────────────────────────┘
```

#### 學生考試頁面
```
┌────────────────────────────────────────┐
│  考試名稱                    ⏱ 45:00   │
├────────────────────────────────────────┤
│  第 3 題 / 共 10 題                     │
│                                        │
│  題目內容在這裡顯示...                   │
│                                        │
│  ○ A. 選項一                           │
│  ○ B. 選項二                           │
│  ● C. 選項三                           │
│  ○ D. 選項四                           │
│                                        │
│  ┌────┐  ┌────┐                       │
│  │ 上一題 │  │ 下一題 │                       │
│  └────┘  └────┘                       │
│                                        │
│           [ 提交答案 ]                  │
└────────────────────────────────────────┘
```

#### 成績頁面
```
┌────────────────────────────────────────┐
│           測驗結果                      │
├────────────────────────────────────────┤
│                                        │
│     你的正確率：80%（8 / 10 題）        │
│                                        │
├────────────────────────────────────────┤
│  ✓ 第 1 題：你的答案 A ｜正確答案 A    │
│  ✗ 第 2 題：你的答案 B ｜正確答案 C    │
│  ✓ 第 3 題：你的答案 D ｜正確答案 D    │
│  ...                                   │
│                                        │
│           [ 回到首頁 ]                  │
└────────────────────────────────────────┘
```

---

## 7. 技術規格

### 7.1 技術選型

| 層級 | 技術 | 說明 |
|------|------|------|
| **Framework** | Next.js 14 (App Router) | 全端框架，API Routes 保護 API Key |
| **Styling** | Tailwind CSS + CSS Variables | 快速開發響應式介面 |
| **UI Components** | Shadcn/ui + Lucide React | 統一設計語言，元件可自訂 |
| **Data Source** | Notion API (@notionhq/client) | Notion 作為資料庫與管理後台 |
| **Deployment** | Zeabur | 支援 Next.js SSR，環境變數管理 |

### 7.2 環境變數

```env
NOTION_API_KEY=secret_xxxxxxxxxxxxx
NOTION_EXAM_DB_ID=xxxxxxxxxxxxxxxx
NOTION_QUESTION_DB_ID=xxxxxxxxxxxxxxxx
NOTION_STUDENT_DB_ID=xxxxxxxxxxxxxxxx
```

### 7.3 Notion API 整合範例

```javascript
// /api/exam/verify - 驗證考試密碼
const response = await notion.databases.query({
  database_id: process.env.NOTION_EXAM_DB_ID,
  filter: {
    and: [
      { property: "password", rich_text: { equals: inputPassword } },
      { property: "status", select: { equals: "進行中" } }
    ]
  }
});
```

### 7.4 專案結構

```
├── app/
│   ├── page.tsx                    # 首頁（學生入口）
│   ├── exam/[id]/
│   │   ├── info/page.tsx           # 填寫個人資訊
│   │   ├── test/page.tsx           # 考試作答頁面
│   │   └── result/page.tsx         # 成績結果頁面
│   └── api/
│       └── exam/
│           ├── verify/route.ts     # 密碼驗證 API
│           └── [id]/
│               ├── questions/route.ts  # 取得題目 API
│               └── submit/route.ts     # 提交答案 API
├── components/                     # Shadcn/ui 元件
├── lib/
│   └── notion.ts                   # Notion Client 初始化
├── .env.local                      # 環境變數（不進版控）
├── tailwind.config.ts
└── package.json
```

---

## 8. 非功能需求

| 需求類型 | 描述 |
|----------|------|
| **效能** | 頁面載入 < 2 秒，API 回應 < 1 秒 |
| **相容性** | 支援 Chrome, Firefox, Safari, Edge |
| **響應式** | 支援手機、平板、電腦（Mobile First） |
| **可用性** | 簡潔直覺的操作介面，Shadcn/ui 統一風格 |
| **安全性** | API Key 僅存於伺服器端，不暴露給前端 |

---

## 9. 開發階段規劃

### Phase 1 - MVP（對應 S01 ~ S04）
- [ ] 專案初始化（Next.js 14 + Tailwind + Shadcn/ui）
- [ ] 建立 Notion API 連線與環境變數設定
- [ ] 學生入口：密碼驗證 + 狀態/時間檢查 (S01)
- [ ] 考試頁面：動態載入題目與作答介面 (S02)
- [ ] 成績計算：前端即時計分並顯示結果 (S03)
- [ ] 成績回寫：提交後寫入 Notion student_db (S04)
- [ ] 部署至 Zeabur

### Phase 2 - 增強功能（對應 T01 ~ T03 驗證 + UX 優化）
- [ ] 答案檢視：顯示每題正確答案與自己的選擇
- [ ] 考試狀態控制：前端正確回應「已結束」狀態 (T02)
- [ ] 錯誤處理：密碼錯誤、API 失敗等友善提示
- [ ] 防重複提交機制

### Phase 3 - 進階功能
- [ ] 隨機出題順序
- [ ] 考試計時功能（倒數計時 + 自動提交）
- [ ] 本地暫存（防止網路中斷遺失作答）
- [ ] 防作弊機制（切換頁面警告）

---

## 10. 風險與限制

| 風險 | 影響 | 緩解措施 |
|------|------|----------|
| Notion API 速率限制（3 req/s） | 大量學生同時提交可能超限 | API Route 層實作請求排隊或延遲重試 |
| Notion API 延遲 | 題目載入或成績寫入較慢 | 前端顯示 Loading 狀態，提供重試按鈕 |
| 網路不穩 | 學生作答中途斷線 | Phase 3 實作本地暫存功能 |
| 密碼洩漏 | 非授權學生進入考試 | 密碼搭配考卷狀態與時間範圍做雙重驗證 |
| 前端計分被篡改 | 學生可能透過開發者工具修改分數 | 提交 API 在伺服器端重新計算正確率後寫入 Notion |

---

## 附錄

### A. 名詞定義
- **考卷 (Exam)**：一份完整的測驗，包含多道題目，對應 `exam_db` 中的一筆資料
- **題目 (Question)**：單一選擇題（四選一），對應 `question_db` 中的一筆資料
- **作答紀錄 (Student Record)**：學生一次考試的提交結果，對應 `student_db` 中的一筆資料
- **正確率 (Accuracy Rate)**：答對題數 / 總題數 × 100%

### B. 參考資料
- [Notion API 文件](https://developers.notion.com/)
- [Next.js 14 文件](https://nextjs.org/docs)
- [Shadcn/ui 文件](https://ui.shadcn.com/)
- [Zeabur 部署文件](https://zeabur.com/docs)
