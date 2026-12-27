# ph-rent-control 接手紀錄

## 專案定位與地區標記
- **產品名稱**：PH Rent Control & Deposit（中文：菲律賓租金管制與押金檢核）
- **Slug / Repo**：`ph-rent-control` / `peterkuo/ph-rent-control`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`PH`**（Philippines，公開清單 `webApps` 標記 `data-region="PH"`）。
- **語系政策（R127）**：Beta 期產品內文 UI 採單語 `[en]`，依 R127 強制隱藏 `#language`（`<header>` 與「？」內皆不顯示語言選單），所有語系回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明菲律賓地區（轉正式版移除 `Beta` 前須依 `languages.md` 補齊 18 語系 UI 與 `PERSONA-QA.md`）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 核心功能與雙導流規範
- **租金漲幅上限檢核（`calc.js`）**：依菲律賓《Rent Control Act》(RA 9653，經 RA 11571 延展至 2027-12-31) 與 **NHSB Resolution No. 2024-01**，檢核月租 `≤ ₱10,000` 住宅適用門檻與原租客續約年度漲幅上限（**2025 年 2.3%**／**2026 年 1.0%**），全額採整數 centavos 運算與 `Math.floor` 捨去確保零尾差超標；支援例外狀況收折（空屋新租客、宿舍／雅房每年限漲 1 次、商業／旅館豁免）。
- **預付與押金檢核（RA 9653 Sec. 7）**：獨立檢核「最多 1 個月預付（advance）」與「最多 2 個月押金（security deposit）」，不以未滿額押金抵銷超收預付；支援選填退租結算（銀行孳息歸租客、扣除水電／毀損與 `Date.UTC()` 租期天數）。
- **列印／匯出與 `LAW_META`**：支援 `@media print` 直出 A4 合規通知書、純文字摘要複製與 UTF-8 BOM + 公式防注入 CSV 匯出；`calc.js` 導出 `LAW_META`（`reviewDue: '2027-01-01'`），跨過複核日自動顯示低調黃色警示條且維持開放試算；結果區與「？」均附免責三要素。
- **雙導流按鈕（R110 / R053）**：`#moreApps` 僅置於「？」彈窗底部（`#feedback` 旁），`#share` 置於「？」彈窗頂端，守住主頁極簡。

## 獨立唯讀「評審團 2.1」審查結果
- **第 1 輪**：`88 / 100`（抓出 `@media print` 漏藏 `#refundReportBox[hidden]` 1 項 P1 與範例亮燈／超收口徑 2 項 P2，已當場全數修復並以無頭 Edge `media: 'print'` 實測確認）。
- **第 2 輪複驗最終分數**：**`92 / 100`（無 P0 / P1，R105 / R110 / R127 / R130 / R053 / R170 / R203 全數 Pass）**；隨後並順手收尾第 2 輪所列 3 項微小 P2 打磨（手機副標 `\u00A0` 防運算符號折行、下拉選單同步 `detectActivePreset`、`dialog form` 吸頂與 `.mini-chip` 40px 高度）。

## 18 語系公開清單一句話自然簡介草稿（R040）
- `en`: Check Philippine RA 9653 annual rent increase caps (2025 2.3% / 2026 1.0% for ≤ ₱10,000/mo), 1-month advance + 2-month deposit limits, and A4 notice print offline.
- `zh-TW`: 依菲律賓《租金管制法》（RA 9653）離線檢核月租 ₱10,000 以下年漲幅上限（2025 年 2.3%／2026 年 1.0%）與「預付 1 個月＋押金 2 個月」法定限制。
- `zh-CN`: 按菲律宾《租金管制法》（RA 9653）离线核查月租 ₱10,000 以下年涨幅上限（2025 年 2.3% / 2026 年 1.0%）与“预付 1 个月＋押金 2 个月”规定。
- `ja`: フィリピンの家賃規制法（RA 9653）に基づき、月 ₱10,000 以下の年間値上げ上限（2025年 2.3%・2026年 1.0%）と前払1か月＋敷金2か月の制限をオフライン確認。
- `ko`: 필리핀 임대차 규제법(RA 9653)에 따라 월 ₱10,000 이하 주거의 연간 인상 상한(2025년 2.3%·2026년 1.0%)과 선불 1개월+보증금 2개월 한도를 오프라인 확인합니다.
- `es`: Verifica sin conexión los topes anuales de aumento de alquiler en Filipinas (RA 9653: 2,3% en 2025 y 1,0% en 2026 para ≤ ₱10.000/mes) y el límite de 1 mes de adelanto y 2 de depósito.
- `pt`: Verifique offline os tetos anuais de reajuste de aluguel nas Filipinas (RA 9653: 2,3% em 2025 e 1,0% em 2026 para ≤ ₱10.000/mês) e o limite de 1 mês adiantado + 2 de depósito.
- `fr`: Vérifiez hors ligne les plafonds annuels de hausse de loyer aux Philippines (RA 9653 : 2,3 % en 2025 et 1,0 % en 2026 sous ₱10 000/mois) et la limite d'1 mois d'avance + 2 de dépôt.
- `de`: Prüft offline die jährlichen Mietobergrenzen auf den Philippinen (RA 9653: 2,3 % in 2025 / 1,0 % in 2026 bis ₱10.000/Monat) sowie maximal 1 Monatsmiete Vorauszahlung und 2 Monate Kaution.
- `it`: Verifica offline i limiti annuali di aumento dell'affitto nelle Filippine (RA 9653: 2,3% nel 2025 e 1,0% nel 2026 fino a ₱10.000/mese) e il tetto di 1 mese anticipato + 2 di deposito.
- `ru`: Офлайн-проверка ограничений роста аренды на Филиппинах (RA 9653: 2,3% в 2025 и 1,0% в 2026 для ≤ ₱10 000/мес) и лимита в 1 месяц аванса и 2 месяца залога.
- `tr`: Filipinler Kira Kontrol Yasası (RA 9653) kapsamında aylık ≤ ₱10.000 konutlarda yıllık artış sınırını (2025 %2,3 / 2026 %1,0) ve 1 ay peşin + 2 ay depozito limitini çevrimdışı kontrol edin.
- `ar`: تحقّق دون اتصال من سقف زيادة الإيجار السنوي في الفلبين (RA 9653: 2.3% لعام 2025 و1.0% لعام 2026 لوحدات ≤ 10,000 بيزو) وحدود الدفعة المقدمة لشهر والتأمين لشهرين.
- `hi`: फिलीपींस के रेंट कंट्रोल एक्ट (RA 9653) के तहत ₱10,000/माह तक के घरों पर वार्षिक किराया वृद्धि सीमा (2025 में 2.3%, 2026 में 1.0%) और 1 माह एडवांस + 2 माह जमा सीमा ऑफलाइन जांचें।
- `bn`: ফিলিপাইনের রেন্ট কন্ট্রোল অ্যাক্ট (RA 9653) অনুযায়ী মাসে ≤ ₱10,000 বাসার বার্ষিক ভাড়া বৃদ্ধির সীমা (২০২৫: ২.৩% ও ২০২৬: ১.০%) এবং ১ মাসের অগ্রিম ও ২ মাসের জামানত অফলাইনে যাচাই করুন।
- `id`: Cek batas kenaikan sewa tahunan Filipina (RA 9653: 2,3% di 2025 & 1,0% di 2026 untuk ≤ ₱10.000/bln) serta batas uang muka 1 bulan dan deposit 2 bulan secara luring.
- `vi`: Kiểm tra ngoại tuyến trần tăng giá thuê nhà tại Philippines (RA 9653: 2,3% năm 2025 và 1,0% năm 2026 với mức ≤ ₱10.000/tháng) cùng giới hạn 1 tháng trả trước và 2 tháng tiền cọc.
- `th`: ตรวจสอบเพดานการปรับขึ้นค่าเช่ารายปีของฟิลิปปินส์แบบออฟไลน์ (RA 9653: ปี 2025 ไม่เกิน 2.3% และปี 2026 ไม่เกิน 1.0% สำหรับค่าเช่า ≤ ₱10,000/เดือน) พร้อมเกณฑ์ล่วงหน้า 1 เดือนและมัดจำ 2 เดือน

## 本機預覽、測試與共用庫品質閘門指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs .
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/ph-rent-control`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="PH"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/ph-rent-control/`
- **Local 測試清單**：已透過 `catalog.mjs --add ph-rent-control "PH Rent Control & Deposit"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（涵蓋 `LAW_META`、`reviewDue` 跨年度邊界、RA 9653 整數分運算與 Sec. 7 獨立超收邊界、`Date.UTC()` 天數計算、單語 `[en]` 與 R127 隱藏 `#language`、18 語 `directory-names.json`、離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs . --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs .`：PASS（`8/8 gates`）
- 無頭 Edge 實機截圖與列印媒體驗證：`1280×800`（`shRatio=1.0`, `header=44px`）、`390×844` Check/Report 雙分頁（`header=44px`, `shRatio=1.41/1.14`, `scrollW=390`）、`@media print` 實測未填退租區塊保持 `display: none`。

## 已知限制與下一步
- 轉正式版（摘除 `Beta`）前需補齊全 18 語系 UI（`locales.js`）與 `PERSONA-QA.md` 5 角色黑盒假人驗貨。
- 待 GH 發布員統一排隊建倉、推送、啟用 Pages 並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:06:09.106Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ph-rent-control（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ph-rent-control/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ph-rent-control --sync --queue` 投遞至 `webApps` 待合批收錄。
