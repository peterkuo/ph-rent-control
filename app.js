'use strict';

const el = id => document.getElementById(id);
const stateKey = 'ph-rent-control.state.v1';
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const SAMPLE_SCENARIOS = Object.freeze({
  violation: {
    capYear: '2026',
    occupancy: 'existing',
    unitType: 'residential',
    currentCentavos: 850_000,
    proposedCentavos: 880_000,
    demandedAdvanceCentavos: 1_700_000,
    demandedDepositCentavos: 1_700_000,
    bankInterestCentavos: 0,
    deductionsCentavos: 0
  },
  compliant: {
    capYear: '2026',
    occupancy: 'existing',
    unitType: 'residential',
    currentCentavos: 800_000,
    proposedCentavos: 808_000,
    demandedAdvanceCentavos: 808_000,
    demandedDepositCentavos: 1_616_000,
    bankInterestCentavos: 0,
    deductionsCentavos: 0
  },
  exempt: {
    capYear: '2026',
    occupancy: 'existing',
    unitType: 'residential',
    currentCentavos: 1_500_000,
    proposedCentavos: 1_650_000,
    demandedAdvanceCentavos: 3_300_000,
    demandedDepositCentavos: 3_300_000,
    bankInterestCentavos: 0,
    deductionsCentavos: 0
  },
  blank: {
    capYear: '2026',
    occupancy: 'existing',
    unitType: 'residential',
    currentCentavos: 0,
    proposedCentavos: 0,
    demandedAdvanceCentavos: 0,
    demandedDepositCentavos: 0,
    bankInterestCentavos: 0,
    deductionsCentavos: 0,
    leaseStart: '',
    leaseEnd: '',
    tenantName: '',
    landlordName: '',
    unitAddress: ''
  }
});

const PRESET_BTN_IDS = Object.freeze({
  violation: 'presetViolation',
  compliant: 'presetCompliant',
  exempt: 'presetExempt'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;
let activeTab = 'check';
let activePreset = detectActivePreset(state);

function detectActivePreset(cfg) {
  for (const key of ['violation', 'compliant', 'exempt']) {
    const s = SAMPLE_SCENARIOS[key];
    if (
      cfg.capYear === s.capYear &&
      cfg.occupancy === s.occupancy &&
      cfg.unitType === s.unitType &&
      cfg.currentCentavos === s.currentCentavos &&
      cfg.proposedCentavos === s.proposedCentavos &&
      cfg.demandedAdvanceCentavos === s.demandedAdvanceCentavos &&
      cfg.demandedDepositCentavos === s.demandedDepositCentavos &&
      cfg.bankInterestCentavos === s.bankInterestCentavos &&
      cfg.deductionsCentavos === s.deductionsCentavos
    ) {
      return key;
    }
  }
  return '';
}

function formatPhp(centavos) {
  const pesos = (centavos || 0) / 100;
  return '₱' + pesos.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatInputPesos(centavos) {
  if (!centavos) return '';
  const pesos = centavos / 100;
  return Number.isInteger(pesos) ? String(pesos) : pesos.toFixed(2);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(SAMPLE_SCENARIOS.violation);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(SAMPLE_SCENARIOS.violation);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(SAMPLE_SCENARIOS.violation);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 2000;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
  } else if (undoBtn) {
    undoBtn.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function translate() {
  const code = detectLanguage(navigator.languages, navigator.language);
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'ph-rent-control', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function syncInputsFromState() {
  el('currentRent').value = formatInputPesos(state.currentCentavos);
  el('proposedRent').value = formatInputPesos(state.proposedCentavos);
  el('demandedAdvance').value = formatInputPesos(state.demandedAdvanceCentavos);
  el('demandedDeposit').value = formatInputPesos(state.demandedDepositCentavos);
  el('bankInterest').value = formatInputPesos(state.bankInterestCentavos);
  el('deductions').value = formatInputPesos(state.deductionsCentavos);
  el('leaseStart').value = state.leaseStart || '';
  el('leaseEnd').value = state.leaseEnd || '';
  el('tenantName').value = state.tenantName || '';
  el('landlordName').value = state.landlordName || '';
  el('unitAddress').value = state.unitAddress || '';
  el('occupancy').value = state.occupancy;
  el('unitType').value = state.unitType;
  el('year2026').setAttribute('aria-pressed', String(state.capYear === '2026'));
  el('year2025').setAttribute('aria-pressed', String(state.capYear === '2025'));
}

function setBoxTone(node, tone) {
  node.classList.remove('is-danger', 'is-ok');
  if (tone) node.classList.add(tone);
}

function setBadgeTone(node, tone, label) {
  node.classList.remove('is-ok', 'is-danger', 'is-warn');
  node.classList.add(tone);
  node.textContent = label;
}

function buildTextSummary(ev) {
  const cfg = ev.config;
  const lines = [
    `PH Rent Control & Deposit Check (${LAW_META.taxYear})`,
    `Verdict: ${el('verdictTitle').textContent} — ${el('verdictSummary').textContent}`,
    `Current Rent: ${formatPhp(cfg.currentCentavos)} | Proposed Rent: ${formatPhp(cfg.proposedCentavos)}`,
    `Cap Period: ${cfg.capYear} (max +${ev.cap.pct.toFixed(1)}%) | Max Legal Rent: ${ev.isHikeCovered ? formatPhp(ev.maxLegalRentCentavos) : 'Not capped'}`,
    `Rent Excess: ${formatPhp(ev.rentExcessCentavos)}/mo (${formatPhp(ev.annualRentExcessCentavos)}/yr)`,
    `Upfront Demanded: ${formatPhp(cfg.demandedAdvanceCentavos)} adv + ${formatPhp(cfg.demandedDepositCentavos)} dep = ${formatPhp(ev.demandedUpfrontCentavos)}`,
    `Legal Max Upfront (1 adv + 2 dep): ${ev.isDepositCovered ? formatPhp(ev.maxUpfrontCentavos) : 'Not capped (exempt)'} | Overcharge: ${formatPhp(ev.upfrontExcessCentavos)}`,
    `Reference: RA 9653 (extended by RA 11571) & NHSB Res. No. 2024-01 (${LAW_META.authority}). For local estimation reference only — not formal legal advice.`
  ];
  return lines.join('\n');
}

function escapeCsvCell(value) {
  const raw = String(value ?? '');
  const guarded = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${guarded.replaceAll('"', '""')}"`;
}

function exportCsv(ev) {
  const cfg = ev.config;
  const rows = [
    ['Field', 'Value', 'Legal Reference'],
    ['Region', LAW_META.region, LAW_META.authority],
    ['Cap Period', `${cfg.capYear} (${ev.cap.pct.toFixed(1)}%)`, 'NHSB Res. No. 2024-01'],
    ['Verdict', el('verdictTitle').textContent, 'RA 9653'],
    ['Current Monthly Rent (PHP)', (cfg.currentCentavos / 100).toFixed(2), 'Threshold <= 10,000.00'],
    ['Proposed Monthly Rent (PHP)', (cfg.proposedCentavos / 100).toFixed(2), ''],
    ['Max Legal Monthly Rent (PHP)', ev.isHikeCovered ? (ev.maxLegalRentCentavos / 100).toFixed(2) : 'N/A (Exempt)', 'NHSB Res. No. 2024-01'],
    ['Monthly Rent Excess (PHP)', (ev.rentExcessCentavos / 100).toFixed(2), ''],
    ['Demanded Advance Rent (PHP)', (cfg.demandedAdvanceCentavos / 100).toFixed(2), 'RA 9653 Sec. 7 (max 1 mo)'],
    ['Demanded Security Deposit (PHP)', (cfg.demandedDepositCentavos / 100).toFixed(2), 'RA 9653 Sec. 7 (max 2 mo)'],
    ['Legal Max Upfront Total (PHP)', ev.isDepositCovered ? (ev.maxUpfrontCentavos / 100).toFixed(2) : 'N/A (Exempt)', '1 mo adv + 2 mo dep'],
    ['Upfront Overcharge (PHP)', (ev.upfrontExcessCentavos / 100).toFixed(2), ''],
    ['Estimated Net Deposit Refund (PHP)', (ev.netRefundCentavos / 100).toFixed(2), 'Deposit + interest - verified deductions'],
    ['Disclaimer', 'For local estimation reference only; not formal legal advice.', LAW_META.officialUrl]
  ];
  const csv = '\uFEFF' + rows.map(r => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `ph-rent-control-${cfg.capYear}.csv`);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(messages.en.toastCsv);
}

function renderReviewBanner() {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  const due = isLawReviewDue(new Date());
  banner.hidden = !due;
}

function renderPrintMeta(ev) {
  const cfg = ev.config;
  el('printDateLine').textContent = `Generated locally on ${new Date().toISOString().slice(0, 10)} · Cap period ${cfg.capYear} (+${ev.cap.pct.toFixed(1)}%)`;
  const hasParty = Boolean(cfg.tenantName || cfg.landlordName || cfg.unitAddress || (cfg.leaseStart && cfg.leaseEnd));
  const partyBlock = el('printPartyBlock');
  partyBlock.hidden = !hasParty;
  el('printPartyTenant').textContent = cfg.tenantName ? `Tenant: ${cfg.tenantName}` : '';
  el('printPartyLandlord').textContent = cfg.landlordName ? `Landlord: ${cfg.landlordName}` : '';
  el('printPartyUnit').textContent = cfg.unitAddress ? `Unit: ${cfg.unitAddress}` : '';
  el('printPartyLease').textContent = (cfg.leaseStart && cfg.leaseEnd)
    ? `Lease: ${cfg.leaseStart} to ${cfg.leaseEnd}${ev.leaseDays !== null ? ` (${ev.leaseDays} days)` : ''}`
    : '';
}

function render() {
  const t = messages.en;
  const ev = evaluateRentControl(state);
  const cfg = ev.config;

  renderReviewBanner();
  renderPrintMeta(ev);

  // Preset active highlight
  for (const [key, id] of Object.entries(PRESET_BTN_IDS)) {
    el(id).classList.toggle('is-active', activePreset === key);
  }

  // Overall status & ruling
  let badgeTone = 'is-ok';
  let badgeLabel = t.statusCompliant;
  let summary = '';

  if (ev.overallStatus === 'incomplete') {
    badgeTone = 'is-warn';
    badgeLabel = t.statusIncomplete;
    summary = 'Enter the current monthly rent (₱) to evaluate RA 9653 coverage, annual hike limits, and 1+2 deposit caps.';
  } else if (ev.overallStatus === 'exempt') {
    badgeTone = 'is-warn';
    badgeLabel = t.statusExempt;
    summary = !ev.isUnitTypeCovered
      ? 'Commercial spaces, hotels, and motels are exempt from RA 9653 residential rent control and deposit caps.'
      : `Current rent (${formatPhp(cfg.currentCentavos)}) exceeds the ₱10,000.00/mo statutory threshold — exempt from RA 9653 caps.`;
  } else if (ev.overallStatus === 'violation') {
    badgeTone = 'is-danger';
    badgeLabel = t.statusViolation;
    const issues = [];
    if (!ev.isRentCompliant) issues.push(`rent increase exceeds +${ev.cap.pct.toFixed(1)}% cap by ${formatPhp(ev.rentExcessCentavos)}/mo`);
    if (!ev.isAdvanceCompliant) issues.push(`advance rent exceeds 1-month limit by ${formatPhp(ev.advanceExcessCentavos)}`);
    if (!ev.isDepositCompliant) issues.push(`security deposit exceeds 2-month limit by ${formatPhp(ev.depositExcessCentavos)}`);
    summary = 'Covered residential unit (≤ ₱10,000/mo): ' + issues.join('; ') + '.';
  } else {
    badgeTone = 'is-ok';
    badgeLabel = t.statusCompliant;
    summary = ev.isHikeCovered
      ? `Covered unit (≤ ₱10,000/mo): proposed rent and upfront 1+2 payments are within ${cfg.capYear} RA 9653 limits.`
      : 'Covered residential unit (new tenant on vacant unit): initial rent is market-set, and upfront payments comply with the 1-mo advance + 2-mo deposit limit.';
  }

  el('verdictTitle').textContent = badgeLabel;
  setBadgeTone(el('statusBadge'), badgeTone, ev.overallStatus === 'incomplete' ? 'Input required' : 'Rent check');
  el('verdictSummary').textContent = summary;

  // Mobile sticky/top live strip
  setBadgeTone(el('stripBadge'), badgeTone, badgeLabel);
  if (ev.overallStatus === 'incomplete') {
    el('stripHeadline').textContent = 'Enter rent';
    el('stripDetail').textContent = 'RA 9653 applies to residential units ≤ ₱10,000/mo.';
  } else if (ev.overallStatus === 'exempt') {
    el('stripHeadline').textContent = 'Not capped';
    el('stripDetail').textContent = !ev.isUnitTypeCovered
      ? 'Commercial / short-term accommodation exempt.'
      : `Rent ${formatPhp(cfg.currentCentavos)} > ₱10,000.00/mo cap threshold.`;
  } else {
    el('stripHeadline').textContent = ev.isHikeCovered
      ? `Max ${formatPhp(ev.maxLegalRentCentavos)}/mo`
      : `Upfront ≤ ${formatPhp(ev.maxUpfrontCentavos)}`;
    const totalExcess = ev.rentExcessCentavos + ev.upfrontExcessCentavos;
    el('stripDetail').textContent = totalExcess > 0
      ? `Excess: ${formatPhp(ev.rentExcessCentavos)}/mo rent · ${formatPhp(ev.upfrontExcessCentavos)} upfront`
      : `Legal upfront max: ${formatPhp(ev.maxUpfrontCentavos)} (1 adv + 2 dep)`;
  }

  // Rent metrics
  if (!ev.hasValidCurrent) {
    el('valMaxRent').textContent = '—';
    el('subMaxRent').textContent = 'Enter current rent';
    el('valProposedRent').textContent = formatPhp(cfg.proposedCentavos);
    el('subProposedRent').textContent = '';
    el('valRentDiff').textContent = '—';
    el('subRentDiff').textContent = '';
    setBoxTone(el('boxRentDiff'), null);
  } else if (!ev.isDepositCovered) {
    el('valMaxRent').textContent = 'Uncapped';
    el('subMaxRent').textContent = 'Exempt from RA 9653';
    el('valProposedRent').textContent = formatPhp(cfg.proposedCentavos);
    el('subProposedRent').textContent = `${ev.actualIncreasePct >= 0 ? '+' : ''}${ev.actualIncreasePct.toFixed(2)}% vs current`;
    el('valRentDiff').textContent = 'Exempt';
    el('subRentDiff').textContent = 'No statutory cap applies';
    setBoxTone(el('boxRentDiff'), null);
  } else if (!ev.isHikeCovered) {
    el('valMaxRent').textContent = 'Market rate';
    el('subMaxRent').textContent = 'New tenant / vacant unit';
    el('valProposedRent').textContent = formatPhp(cfg.proposedCentavos);
    el('subProposedRent').textContent = `${ev.actualIncreasePct >= 0 ? '+' : ''}${ev.actualIncreasePct.toFixed(2)}% vs prior`;
    el('valRentDiff').textContent = 'Exempt (New Tenant)';
    el('subRentDiff').textContent = cfg.unitType === 'boarding_dorm'
      ? 'Boarding/dorm: max 1 increase per calendar year'
      : 'Deposit & advance 1+2 cap still applies';
    setBoxTone(el('boxRentDiff'), 'is-ok');
  } else {
    el('valMaxRent').textContent = formatPhp(ev.maxLegalRentCentavos);
    el('subMaxRent').textContent = `${cfg.capYear} cap +${ev.cap.pct.toFixed(1)}% ·\u00A0+${formatPhp(ev.maxIncreaseCentavos)}`;
    el('valProposedRent').textContent = formatPhp(cfg.proposedCentavos);
    el('subProposedRent').textContent = `${ev.actualIncreasePct >= 0 ? '+' : ''}${ev.actualIncreasePct.toFixed(2)}% ·\u00A0${ev.actualIncreaseCentavos >= 0 ? '+' : ''}${formatPhp(ev.actualIncreaseCentavos)}`;
    if (ev.rentExcessCentavos > 0) {
      el('valRentDiff').textContent = '+' + formatPhp(ev.rentExcessCentavos) + '/mo';
      el('subRentDiff').textContent = `Exceeds ${cfg.capYear} cap (${formatPhp(ev.annualRentExcessCentavos)}/yr)`;
      setBoxTone(el('boxRentDiff'), 'is-danger');
    } else {
      el('valRentDiff').textContent = '₱0.00 (Legal)';
      el('subRentDiff').textContent = `Within ${cfg.capYear} +${ev.cap.pct.toFixed(1)}% limit`;
      setBoxTone(el('boxRentDiff'), 'is-ok');
    }
  }

  // Upfront deposit & advance metrics
  if (!ev.hasValidCurrent) {
    el('valMaxUpfront').textContent = '—';
    el('subMaxUpfront').textContent = '1 mo adv + 2 mo dep';
    el('valDemandedUpfront').textContent = formatPhp(ev.demandedUpfrontCentavos);
    el('subDemandedUpfront').textContent = `${formatPhp(cfg.demandedAdvanceCentavos)} + ${formatPhp(cfg.demandedDepositCentavos)}`;
    el('valUpfrontDiff').textContent = '—';
    el('subUpfrontDiff').textContent = '';
    setBoxTone(el('boxUpfrontDiff'), null);
  } else if (!ev.isDepositCovered) {
    el('valMaxUpfront').textContent = 'Uncapped';
    el('subMaxUpfront').textContent = 'Exempt (> ₱10k / type)';
    el('valDemandedUpfront').textContent = formatPhp(ev.demandedUpfrontCentavos);
    el('subDemandedUpfront').textContent = `${formatPhp(cfg.demandedAdvanceCentavos)} adv + ${formatPhp(cfg.demandedDepositCentavos)} dep`;
    el('valUpfrontDiff').textContent = 'Contract-governed';
    el('subUpfrontDiff').textContent = 'RA 9653 Sec. 7 does not apply';
    setBoxTone(el('boxUpfrontDiff'), null);
  } else {
    el('valMaxUpfront').textContent = formatPhp(ev.maxUpfrontCentavos);
    el('subMaxUpfront').textContent = `Adv\u00A0≤\u00A0${formatPhp(ev.maxAdvanceCentavos)} · Dep\u00A0≤\u00A0${formatPhp(ev.maxDepositCentavos)}`;
    el('valDemandedUpfront').textContent = formatPhp(ev.demandedUpfrontCentavos);
    el('subDemandedUpfront').textContent = `${formatPhp(cfg.demandedAdvanceCentavos)} adv + ${formatPhp(cfg.demandedDepositCentavos)} dep`;
    if (!ev.isUpfrontCompliant) {
      const parts = [];
      if (ev.advanceExcessCentavos > 0) parts.push(`+${formatPhp(ev.advanceExcessCentavos)} excess advance`);
      if (ev.depositExcessCentavos > 0) parts.push(`+${formatPhp(ev.depositExcessCentavos)} excess deposit`);
      if (ev.upfrontNetDiffCentavos !== ev.upfrontExcessCentavos && ev.upfrontNetDiffCentavos > 0) {
        parts.push(`net upfront +${formatPhp(ev.upfrontNetDiffCentavos)}`);
      }
      el('valUpfrontDiff').textContent = '+' + formatPhp(ev.upfrontExcessCentavos);
      el('subUpfrontDiff').textContent = parts.join(' · ');
      setBoxTone(el('boxUpfrontDiff'), 'is-danger');
    } else {
      el('valUpfrontDiff').textContent = '₱0.00 (Legal)';
      el('subUpfrontDiff').textContent = 'Within 1-mo advance & 2-mo deposit Sec. 7 cap';
      setBoxTone(el('boxUpfrontDiff'), 'is-ok');
    }
  }

  // Move-out refund section
  const showRefund = cfg.bankInterestCentavos > 0 || cfg.deductionsCentavos > 0 || (cfg.leaseStart && cfg.leaseEnd);
  el('refundReportBox').hidden = !showRefund;
  if (showRefund) {
    el('valNetRefund').textContent = formatPhp(ev.netRefundCentavos);
    const termStr = ev.leaseDays !== null ? `${ev.leaseDays} days · ` : '';
    el('subNetRefund').textContent = ev.deductionShortfallCentavos > 0
      ? `${termStr}Deductions exceed deposit+interest by ${formatPhp(ev.deductionShortfallCentavos)}`
      : `${termStr}Deposit ${formatPhp(cfg.demandedDepositCentavos)} + interest ${formatPhp(cfg.bankInterestCentavos)} − deductions ${formatPhp(cfg.deductionsCentavos)}`;
  }

  window.__lastEval = ev;
}

function setTab(tabName) {
  activeTab = tabName === 'report' ? 'report' : 'check';
  const isCheck = activeTab === 'check';
  el('tabCheck').setAttribute('aria-selected', String(isCheck));
  el('tabReport').setAttribute('aria-selected', String(!isCheck));
  el('panelCheck').classList.toggle('is-active', isCheck);
  el('panelReport').classList.toggle('is-active', !isCheck);
}

function applyPreset(key) {
  lastUndoSnapshot = { ...state };
  activePreset = key;
  state = normalizeConfig(SAMPLE_SCENARIOS[key]);
  saveState();
  syncInputsFromState();
  render();
  showToast(key === 'blank' ? messages.en.toastReset : messages.en.toastSample, {
    canUndo: true,
    durationMs: 3600
  });
}

function bindEvents() {
  el('version').textContent = RELEASE;
  el('help').onclick = () => dialog.showModal();
  el('tabCheck').onclick = () => setTab('check');
  el('tabReport').onclick = () => setTab('report');

  el('presetViolation').onclick = () => applyPreset('violation');
  el('presetCompliant').onclick = () => applyPreset('compliant');
  el('presetExempt').onclick = () => applyPreset('exempt');
  el('resetBtn').onclick = () => applyPreset('blank');

  undoBtn.onclick = () => {
    if (!lastUndoSnapshot) return;
    state = normalizeConfig(lastUndoSnapshot);
    lastUndoSnapshot = null;
    activePreset = detectActivePreset(state);
    saveState();
    syncInputsFromState();
    render();
    showToast(messages.en.toastUndone);
  };

  const moneyBindings = [
    ['currentRent', 'currentCentavos'],
    ['proposedRent', 'proposedCentavos'],
    ['demandedAdvance', 'demandedAdvanceCentavos'],
    ['demandedDeposit', 'demandedDepositCentavos'],
    ['bankInterest', 'bankInterestCentavos'],
    ['deductions', 'deductionsCentavos']
  ];
  for (const [inputId, field] of moneyBindings) {
    el(inputId).addEventListener('input', e => {
      activePreset = '';
      state[field] = toCentavos(e.target.value, 0);
      saveState();
      render();
    });
  }

  for (const [inputId, field] of [['leaseStart', 'leaseStart'], ['leaseEnd', 'leaseEnd'],
    ['tenantName', 'tenantName'], ['landlordName', 'landlordName'], ['unitAddress', 'unitAddress']]) {
    el(inputId).addEventListener('input', e => {
      state[field] = e.target.value;
      saveState();
      render();
    });
  }

  el('occupancy').addEventListener('change', e => {
    state = normalizeConfig({ ...state, occupancy: e.target.value });
    activePreset = detectActivePreset(state);
    saveState();
    render();
  });
  el('unitType').addEventListener('change', e => {
    state = normalizeConfig({ ...state, unitType: e.target.value });
    activePreset = detectActivePreset(state);
    saveState();
    render();
  });

  // Refund-only display check (not activePreset matching)
  el('year2026').onclick = () => {
    activePreset = '';
    state.capYear = '2026';
    saveState();
    syncInputsFromState();
    render();
  };
  el('year2025').onclick = () => {
    activePreset = '';
    state.capYear = '2025';
    saveState();
    syncInputsFromState();
    render();
  };

  for (const btn of document.querySelectorAll('[data-rent]')) {
    btn.addEventListener('click', () => {
      activePreset = '';
      state.currentCentavos = Number(btn.dataset.rent) * 100;
      if (state.proposedCentavos === 0) state.proposedCentavos = state.currentCentavos;
      saveState();
      syncInputsFromState();
      render();
    });
  }

  for (const btn of document.querySelectorAll('[data-hike]')) {
    btn.addEventListener('click', () => {
      activePreset = '';
      const pct = Number(btn.dataset.hike);
      const bps = Math.round(pct * 100);
      state.proposedCentavos = state.currentCentavos + Math.floor((state.currentCentavos * bps) / 10_000);
      saveState();
      syncInputsFromState();
      render();
    });
  }

  for (const btn of document.querySelectorAll('[data-adv-mo]')) {
    btn.addEventListener('click', () => {
      activePreset = '';
      const mo = Number(btn.dataset.advMo);
      const basis = state.proposedCentavos || state.currentCentavos;
      state.demandedAdvanceCentavos = basis * mo;
      saveState();
      syncInputsFromState();
      render();
    });
  }

  for (const btn of document.querySelectorAll('[data-dep-mo]')) {
    btn.addEventListener('click', () => {
      activePreset = '';
      const mo = Number(btn.dataset.depMo);
      const basis = state.proposedCentavos || state.currentCentavos;
      state.demandedDepositCentavos = basis * mo;
      saveState();
      syncInputsFromState();
      render();
    });
  }

  el('printBtn').onclick = () => {
    if (typeof window.print === 'function') window.print();
  };

  el('copyBtn').onclick = async () => {
    const ev = window.__lastEval || evaluateRentControl(state);
    const text = buildTextSummary(ev);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(messages.en.toastCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? messages.en.toastCopied : messages.en.shareFailed);
    } catch {
      showToast(messages.en.shareFailed);
    }
  };

  el('csvBtn').onclick = () => {
    const ev = window.__lastEval || evaluateRentControl(state);
    exportCsv(ev);
  };

  const shareBtn = el('share');
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const t = messages.en;
      const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
      const title = document.title;
      const summary = url ? `${title} — ${url}` : title;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(url ? { title, text: title, url } : { title, text: title });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(summary);
          showToast(t.shareCopied);
          return;
        } catch {}
      }
      try {
        const area = document.createElement('textarea');
        area.value = summary;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.append(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        showToast(ok ? t.shareCopied : t.shareFailed);
      } catch {
        showToast(t.shareFailed);
      }
    };
  }
}

translate();
syncInputsFromState();
bindEvents();
render();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
