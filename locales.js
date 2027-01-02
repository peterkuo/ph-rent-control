'use strict';

const messages = {
  en: {
    name: 'English',
    appTitle: 'PH Rent Control',
    regionTag: 'Philippines · RA 9653',
    betaTag: '· Beta',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & Legal Basis',
    close: 'Close',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    share: 'Share tool link',
    shareCopied: 'Tool link copied.',
    shareFailed: 'Unable to share or copy the link.',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.',
    tabCheck: 'Check Rent & Deposit',
    tabReport: 'Verdict & Print',
    lawBannerText: 'Notice: NHSB Resolution No. 2024-01 covers 2025–2026 (review due 2027-01-01). Verify the latest DHSUD/NHSB issuance for current caps — calculator remains open for historical & 2025–2026 checks.',
    presetViolation: 'Sample: Over-Cap + 2+2',
    presetCompliant: 'Sample: Compliant ₱8k',
    presetExempt: 'Sample: Exempt ₱15k',
    resetBtn: 'Reset',
    toastUndo: 'Undo',
    toastUndone: 'Previous values restored.',
    toastReset: 'Reset to blank check.',
    toastSample: 'Sample scenario loaded.',
    toastCopied: 'Compliance summary copied.',
    toastCsv: 'CSV exported.',
    secRentCap: '1. Monthly Rent & Annual Cap',
    currentRentLabel: 'Current monthly rent (PHP)',
    proposedRentLabel: 'Proposed / new monthly rent (PHP)',
    capYearLabel: 'NHSB cap period',
    cap2026: '2026 (max +1.0%)',
    cap2025: '2025 (max +2.3%)',
    exceptionsSummary: 'Unit & Tenancy Exceptions (optional)',
    occupancyLabel: 'Tenancy status',
    occExisting: 'Existing / renewing tenant',
    occNew: 'New tenant (unit became vacant)',
    unitTypeLabel: 'Property classification',
    unitResidential: 'Apartment / house / room',
    unitBoarding: 'Boarding house / dorm / bedspace',
    unitCommercial: 'Commercial / hotel / motel',
    exceptionsNote: 'Vacant units leased to a new tenant are exempt from the annual % hike cap, though covered residential units (≤ ₱10,000) remain subject to the 1-mo advance & 2-mo deposit limit. Boarding/dorm units allow only one increase per calendar year.',
    secDeposit: '2. Advance Rent & Security Deposit',
    demandedAdvanceLabel: 'Demanded advance rent (PHP)',
    demandedDepositLabel: 'Demanded security deposit (PHP)',
    refundSummary: 'Move-Out Deposit Refund & A4 Notice Details (optional)',
    leaseStartLabel: 'Lease start date',
    leaseEndLabel: 'Lease end date',
    bankInterestLabel: 'Bank interest earned on deposit (PHP)',
    deductionsLabel: 'Verified unpaid utilities / damages (PHP)',
    tenantNameLabel: 'Tenant name (for A4 print)',
    landlordNameLabel: 'Landlord / lessor name (for A4 print)',
    unitAddressLabel: 'Unit / property address (for A4 print)',
    verdictLabel: 'RA 9653 Compliance Verdict',
    statusViolation: 'Non-Compliant',
    statusCompliant: 'Compliant',
    statusExempt: 'Exempt (> ₱10k / Type)',
    statusIncomplete: 'Enter Rent',
    metricMaxRent: 'Max legal monthly rent',
    metricProposedRent: 'Proposed monthly rent',
    metricRentDiff: 'Monthly rent excess',
    metricMaxUpfront: 'Legal max upfront (1 adv + 2 dep)',
    metricDemandedUpfront: 'Demanded upfront total',
    metricUpfrontDiff: 'Upfront overcharge',
    metricNetRefund: 'Est. net deposit refund',
    printBtn: 'Print A4 Notice',
    copyBtn: 'Copy Summary',
    csvBtn: 'Export CSV',
    disclaimerShort: 'For local estimation reference only — not formal legal advice. Based on Philippine Rent Control Act (RA 9653, extended via RA 11571) & NHSB Resolution No. 2024-01 (2025–2026; DHSUD).',
    helpRulesHeading: 'Philippines Rent Control Rules (2025–2026)',
    helpRulesBody1: 'Coverage (RA 9653 & NHSB Res. No. 2024-01): Applies to residential units with monthly rent of ₱10,000 or less. For the same continuing tenant, annual increases are capped at 2.3% in 2025 and 1.0% in 2026.',
    helpRulesBody2: 'Advance & Deposit (RA 9653 Sec. 7): Landlords cannot demand more than 1 month advance rent and 2 months security deposit. Security deposits must be kept in a bank account under the lessor’s name, with all earned bank interest returned to the tenant at lease end (less lawful unpaid utilities/damages).',
    helpRulesBody3: 'Disputes & Mediation: Unlawful rent hikes or deposit withholding fall under mandatory Barangay Mediation (Katarungang Pambarangay) before court action. Official reference: DHSUD (dhsud.gov.ph).',
    helpDisclaimerHeading: 'Applicable Region & Disclaimer',
    helpDisclaimerBody: 'Philippines (PH) only. For local estimation reference only — not formal legal or tax advice. Verify current NHSB/DHSUD circulars before formal proceedings.'
  }
};

function matchLanguage(code) {
  if (!code) return null;
  const raw = String(code).trim().toLowerCase();
  if (raw === 'en' || raw.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list, fallback) {
  const first = list?.[0] || fallback;
  return matchLanguage(first) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
