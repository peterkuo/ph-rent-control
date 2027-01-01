# Parity Matrix — `ph-rent-control` (`calculator-kit` A-Track Migration)

> **基準**：線上正式版 `v001` (`289db39`)、本機 `HEAD` `cb6bc5a`（含 `LAW-SPEC.md` R0-VERIFIED）、未提交 `v002` 候選（修正 `PH-RENT-CONTROL-P3-001` 重複狀態標籤，已完整保留）。
> **法規依據**：`docs/LAW-SPEC.md`（R0-VERIFIED）、RA 9653（經 RA 11571 延展至 2027-12-31）、NHSB Res. No. 2024-01（DHSUD）。

| 既有功能 / 真人定案 | 來源 | 狀態 | 說明 |
|---|---|---|---|
| PH 單語 `[en]` Beta、隱藏 `#language`、`data-region="PH"` | `AGENTS.md`, `KNOWLEDGE.md`, R127 | `preserved` | `locales.js` 維持 `[en]`，`index.html` 無 `#language`，`directory-names.json` 保留全 18 語。 |
| `LAW_META`、`reviewDue: '2027-01-01'` 黃色警示條且保持開放試算 | `AGENTS.md`, `verify.mjs`, R130 | `preserved` | **不因換代順延 `reviewDue`**（`LAW-SPEC.md` 註記 `2027-01-15`，本機與 `verify.mjs` 採較嚴之 `2027-01-01`）；於 2027-01-01 當日即觸發黃條（保留 `>=` 語意）。 |
| 免責三要素（主結果區＋「？」彈窗） | `AGENTS.md`, `KNOWLEDGE.md` | `preserved` | 僅供本機試算參考／非正式法律意見／2025–2026 RA 9653 & NHSB Res. No. 2024-01 · DHSUD。 |
| 雙導流 `#moreApps`（「？」底部）、`#share`（「？」頂端） | `AGENTS.md`, R110, R053 | `preserved` | 主頁零導流連結，維持極簡首屏。 |
| 月租門檻 `≤ ₱10,000.00` 與 2026 年 1.0% / 2025 年 2.3% 上限 | `LAW-SPEC.md`, `calc.js` | `improved` | 計算引擎同位遷移至 `calculator-kit` BigInt 確定性 DAG（`calc-kit.js` + `calc-descriptor.js` + `calc.js` 單引擎薄殼）。 |
| 漲幅上限整數分無條件捨去（`FLOOR`） | `KNOWLEDGE.md`, `calc.js` | `preserved` | 依 `KNOWLEDGE.md` 第二層決策，採 `FLOOR` 確保最高合法月租絕不因四捨五入反超法定 1.0% / 2.3% 上限（`LAW-SPEC.md` 5 筆整百元抽查與 `HALF_UP` 完全同值）。 |
| RA 9653 Sec. 7 預付 1 個月＋押金 2 個月獨立檢核 | `calc.js`, `verify.mjs` | `preserved` | 不以未滿額押金抵銷超收預付；空屋新租客月租 ≤ ₱10,000 仍受 1+2 限制；商用／旅館／超門檻豁免。 |
| 退租押金結算（孳息歸租客、扣除水電／毀損、缺額計算）與 `Date.UTC()` 天數 | `calc.js`, `app.js` | `preserved` | 透過 `date.days` 計算 UTC 天數；同日 `start === end` 維持回傳 `0`（相容舊行為），`end < start` 回傳 `null`。 |
| 3 組一鍵範例、空白重設與 Toast Undo | `app.js`, R203 | `preserved` | 保留既有快速門檻 chips 與即時試算條（最短路徑）。 |
| A4 合規通知書列印、純文字摘要複製、防公式注入 CSV 匯出 | `index.html`, `style.css`, `app.js` | `preserved` | 補強 `@media print` 通用 `[hidden] { display: none !important; }`（修復 `stability-lint --strict` `css-print-hidden-guard` 警告）。 |
| `PH-RENT-CONTROL-P3-001` 徽章與標題去重（`v002` 未提交候選） | `docs/HANDOFF.md`, `app.js` | `preserved` | 保留既有 `v002` 進版與 `#statusBadge` 區分文案（`Rent check` / `Input required`）。 |
| `ph-rent-control.state.v1` 本機儲存鍵無損續用 | `app.js`, R114 | `preserved` | 沿用同一 slug 鍵名與 `schemaVersion: 1`，通過升級／編輯／回退／再升級雙向演練。 |
| 離線單檔 `offline.html`、SW 雙軌快取、歷史版本隔離 | `sw.js`, `tools/offline.mjs`, `tools/history.mjs` | `preserved` | `sw.js` 同步納入 `./calc-kit.js` 與 `./calc-descriptor.js`；重建 `offline.html` 並通過 `verify.mjs` 靜態安全掃描。 |
| 手機 `44×44px` 觸控熱區護欄 | `CALCULATOR-KIT-MIGRATION.md` §4 | `improved` | 於 `style.css` 尾端補上 `@media screen and (max-width: 960px)` 之 `.mini-chip` / `#undoBtn` 最小 `44px` 熱區。 |
| 嚴格金額解析（全形數字、千分位驗證、防科學記號／溢位） | `calculator-kit` `parseStrictInputNumber` | `improved` | `calc.js` `toCentavos` 改採 `CalculatorKit.parseStrictInputNumber`，消除浮點 `* 100` 尾差。 |
| 未提交舊有功能刪除 | — | `無` | 零功能閹割（0 deleted features）。 |

## 獨立對拍與未決差異
- `old vs new vs oracle` 2,000+ 組三方對拍、性質測試、變形測試、突變測試與回退演練均納入 `tools/verify.mjs`（詳見最終執行結果）。
- 已知跨工具細微口徑差異（已保留紀錄，不擅改 `webapp-kit`）：`calculator-kit` 內建 `checkLawReviewDue` 使用 `today > reviewDue`（於 `2027-01-01` 回傳 `false`），而本案既定 `verify.mjs` 要求 `today >= reviewDue`（於 `2027-01-01` 回傳 `true`），故 `calc.js` 薄殼保留 `>=`；建議後續以 `audit.mjs submit` 回報共用庫確認。
