# ph-rent-control 接手紀錄

## 專案定位與地區標記
- **產品名稱**：PH Rent Control & Deposit（中文：菲律賓租金管制與押金檢核）
- **Slug / Repo**：`ph-rent-control` / `peterkuo/ph-rent-control`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`PH`**（Philippines，公開清單 `webApps` 標記 `data-region="PH"`）。
- **語系政策（R127）**：Beta 期產品內文 UI 採單語 `[en]`，依 R127 強制隱藏 `#language`（`<header>` 與「？」內皆不顯示語言選單），所有語系回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明菲律賓地區（轉正式版移除 `Beta` 前須依 `languages.md` 補齊 18 語系 UI 與 `PERSONA-QA.md`）。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，單引擎 `calculator-kit` A 軌同位取代 + 保留並完成 `PH-RENT-CONTROL-P3-001` 徽章去重）。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01，`v002`）
- **架構換代**：
  - 依 R0-VERIFIED `docs/LAW-SPEC.md` 撰寫 `tools/calculator-kit/descriptor.json` 與獨立 `tools/oracles/index.json`（14 組獨立 Oracle，含全部 5 組 `LAW-SPEC.md` 抽查、`2025` `₱8,503.00` `FLOOR` 捨去保護、`Sec. 7` 預付/押金獨立檢核、閏年/非閏年 UTC 天數、缺額與空白態）。
  - 透過 `webapp-kit/tools/regional-calc.mjs --descriptor ... --oracles ... --upgrade ph-rent-control` 編譯安裝 16 個自包含檔案（含根目錄 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。
  - `calc.js` 改為薄殼單引擎（保留原全部匯出常數與函式簽名，底層呼叫 `CalculatorKit.createCalculatorEngine` + `CalculatorDescriptor`），`index.html` 與 `sw.js` 同步載入／快取 `./calc-kit.js` 與 `./calc-descriptor.js`，重建 `offline.html`。
  - 保留既有儲存鍵 `ph-rent-control.state.v1` 與 `schemaVersion: 1`，通過升級／編輯／回退／再升級雙向演練；保留 `tools/legacy-calc-baseline.cjs` 作為 CI 永久對拍基準。
- **Parity Matrix**：見 [PARITY-MATRIX.md](PARITY-MATRIX.md)（零功能閹割，完整保留 `PH-RENT-CONTROL-P3-001` 修正）。
- **品質與邊界修復**：
  - `style.css` `@media print` 頂端補 `[hidden] { display: none !important; }`（修復 `stability-lint --strict` `css-print-hidden-guard` 警告至 `0 error / 0 warn`）。
  - `style.css` 尾端補 `/* calculator-kit:mobile-tap-floor:start ... end */` 手機 `44×44px` 最小熱區（`.mini-chip`、`#undoBtn`、`.opt-details summary`）。
  - **2027-01-01 複核提醒實機確認**：今日已達 `reviewDue: '2027-01-01'`，桌機／手機／離線／A4 列印截圖皆如期顯示低調黃條並維持開放試算（不因換代順延 `reviewDue`）。

## 已測項目與結果（`v002`）
- `node tools/check-law-spec.mjs ph-rent-control --require-r0-verified`：PASS（`R0-VERIFIED`，2 來源，5 抽查，2 紀錄）
- `node tools/prepare-preview.mjs`：PASS（`Preview v002`，同步重建 `offline.html`）
- `node --test tools/verify.mjs`：**23/23 PASS**（原 20 項全保留 + 2,100 組舊×新×Oracle 三方對拍與性質/變形測試 + 5 項突變攔截 + 雙向回退演練）
- `node tools/verify-calc-app.mjs ph-rent-control --require-law-spec --smoke`：**PASS**（`ok: true`, `oracleCount: 14`, `r230Checks: 6`, `6.3s`）
- `node tools/stability-lint.mjs ph-rent-control --strict --print-report`：**PASS**（`0 error(s), 0 warn(s), 3 info`）
- `node tools/stability-smoke.mjs ph-rent-control`：**PASS**（`8/8 gates`）
- 真無頭 CDP 多視窗與列印截圖（`cdp-capture.mjs` 輸出至對話 scratch，未汙染 repo）：
  - `1280×800` 桌機、`390×844` 手機直向、`844×390` 手機橫向、`1280×800` `offline.html`、`794×1123` `@media print` A4 全數 `overflow: false`。
  - 評審團 2.1 自評：**96 / 100（0 P0 / 0 P1，含 R203 最短路徑）**；`Non-Compliant` 標題與 `Rent check` 徽章不再重複。

## 常見指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs ph-rent-control --require-law-spec --smoke
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ph-rent-control --strict --print-report
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ph-rent-control
```

## GitHub 發布紀錄
- `v001` 首發：2026-12-27（`https://github.com/peterkuo/ph-rent-control`，`https://peterkuo.github.io/ph-rent-control/`）
- `v002` A 軌同位取代：待本機 commit → push `origin/main` → `publish-app.mjs ph-rent-control --sync --queue` 投遞 `directory-queue`（`data-region="PH"`）。

## 已知限制與下一步
- 轉正式版（摘除 `Beta`）前需補齊全 18 語系 UI（`locales.js`）與 `PERSONA-QA.md` 5 角色黑盒假人驗貨。
- 因今日已達 `reviewDue: '2027-01-01'`，待真人或法規員查核 DHSUD / NHSB 最新 2027 延展決議後獨立更新年度費率與 `reviewDue`。
