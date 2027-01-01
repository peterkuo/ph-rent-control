# ph-rent-control 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ph-rent-control` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為菲律賓租屋族與房東提供 1 秒開啟、零上傳、全離線的租金管制與押金合規檢核工具，涵蓋 RA 9653 適用門檻（月租 ≤ ₱10,000）、NHSB Res. No. 2024-01 年度漲幅上限（2025 年 2.3%／2026 年 1.0%）、Section 7 預付 1 個月＋押金 2 個月限制，並支援乾淨 A4 正式通知書列印與退租押金結算。

### 🏛️ 不可動憲法原則
- 歸類為 **(A) 類硬地區限定 App**（`data-region="PH"`），`calc.js` 導出標準 `LAW_META`，跨過 `reviewDue`（`2027-01-01`）顯示低調黃條但保持開放試算。
- 主結果區旁與「？」說明頁必附免責三要素（僅供本機試算參考／非正式法律意見／2025–2026 RA 9653 & NHSB Res. No. 2024-01 · DHSUD）。
- 雙導流：`#moreApps` 只放「？」彈窗底部（`#feedback` 旁）；`#share` 依 R053 放「？」彈窗頂端；單語 `[en]` 依 R127 強制隱藏 `#language`。
- 金額採整數分（centavos）計算零尾差、天期採 `Date.UTC()` 免疫 DST、零外部 CDN、零上傳。

### 🗣️ 真人關鍵原話摘錄
- 2026-12-27（第三期國家特化產線派工規格）：「PH Rent Control & Deposit（菲律賓租金管制與押金檢核）、(A) 類 `data-region="PH"`、`v001 · Beta`，單語 `[en]` 依 R127 隱藏 `#language`、`LAW_META` 與跨年度黃條、18 語 `directory-names.json`、硬防線＋評審團 2.1 ≥ 90 分閉環，採 GH 單線發布解耦。」

## 💡 第二層：給人看的技術真相與決策依據

- **漲幅上限採整數分無條件捨去（`Math.floor`）**：計算最高合法月租漲幅 `Math.floor(currentCentavos * cap.bps / 10000)`，確保最終合法租金絕不因四捨五入反超法定百分比上限（例如 ₱8,550 × 1.0% = ₱85.50 精確無尾差）。
- **空屋新租客與上限門檻互動**：依 RA 9653 與 NHSB Res. No. 2024-01，原承租戶續約適用年度漲幅上限；若房屋空置後租予新房客，初始租金可依市場議定（宿舍／雅房類仍限每年最多調漲 1 次），但只要月租仍 ≤ ₱10,000，Section 7「最多 1 個月預付＋2 個月押金」依然適用。
- **單語架構與 `offline.html` 獨立運作**：`app.js` 內含完整事件綁定、Toast Undo、`#help` 彈窗與 `#share` 行為，`site.js` 僅負責 Service Worker 更新與公開站 GoatCounter，確保下載後的 `offline.html`（不含 `site.js`）功能完全等價。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- 2026-12-27｜Beta 期 UI 採單語 `[en]` 並隱藏 `#language`（R127），`tools/directory-names.json` 備齊全 18 語系；轉正式版前再補齊 18 語系 UI 與 Persona QA。
- 2026-12-27｜R105 `[hidden]` 規則限縮於 `@media screen`，確保於手機任一分頁點擊列印皆直出完整 A4 合規摘要表。

### 🚫 故意不做／已否決方案
- 不在主頁放置 `#moreApps` 或 `#share` 按鈕，守住主頁極簡與防誤離結果；不預設打開例外開關與個人姓名欄，維持開箱即算一屏收盡。

## 📥 第四層：近期討論收件區（待壓縮）

- 2027-01-01｜完成 A 軌 `calculator-kit` 同位取代（`v002`）：`calc.js` 轉為呼叫 `calc-kit.js` + `calc-descriptor.js` 的單引擎薄殼，保留既有 `ph-rent-control.state.v1` 儲存鍵、`FLOOR` 捨去保護與 `reviewDue: '2027-01-01'`（不因換代順延，當日黃條正常觸發）。
- 2027-01-01｜**踩坑備忘（跨工具細微口徑）**：`calculator-kit` 內建 `checkLawReviewDue` 使用 `today > reviewDue`（`2027-01-01` 回傳 `false`），但本案既定 `verify.mjs` 要求 `today >= reviewDue`（`2027-01-01` 回傳 `true`），故 `calc.js` 薄殼保留 `>=`；另 `toCentavos` 使用 `parseStrictInputNumber` 不設 `max` 再手動鉗制於 `MAX_PHP_CENTAVOS`（₱1,000,000），避免輸入超高合法月租時誤退回「Enter Rent」而非「Exempt」。
