# ph-rent-control 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ph-rent-control`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。
- 每次交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及共用庫品質閘門，確認離線檔與來源同步。

## 本專案特有規範與地區標記（PH / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`PH`**（Philippines），公開清單 `webApps` 投遞標記為 `data-region="PH"`。
- **語系政策（Beta 期，R127）**：開發與 Beta 期採單語 `[en]`，依 R127 強制隱藏 `#language`（`<header>` 與「？」內皆不顯示語言選單），所有語系回退 `en`；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明菲律賓地區標示。轉正式版（移除 `Beta`）前依 `languages.md` 補齊全 18 語系 UI 與 Persona QA。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **`LAW_META` 與免責底線（R130）**：`calc.js` 導出 `LAW_META`（`region: 'PH'`、`taxYear: '2025-2026'`、`reviewDue: '2027-01-01'`）；過 `reviewDue` 自動顯示低調黃色警示條並維持開放試算；主結果區旁與「？」說明頁均明示免責三要素（僅供本機試算參考／非正式法律意見／RA 9653 & NHSB Res. No. 2024-01 · DHSUD）。
- **雙導流按鈕（R110 / R053）**：`#moreApps` 固定放「？」彈窗底部（`#feedback` 旁），絕不放主頁；`#share` 放「？」彈窗頂端（R053 純個人試算工具分流）。
