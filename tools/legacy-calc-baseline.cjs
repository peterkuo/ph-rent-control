'use strict';

// Philippines Rent Control Act (RA 9653, extended through Dec 31, 2027 by RA 11571)
// and NHSB Resolution No. 2024-01 (2025: 2.3% cap; 2026: 1.0% cap for covered units <= PHP 10,000/mo).
// All monetary calculations use integer centavos (1 PHP = 100 centavos) for exact arithmetic.

const LAW_META = Object.freeze({
  region: 'PH',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'DHSUD / NHSB (RA 9653, NHSB Res. No. 2024-01)',
  officialUrl: 'https://dhsud.gov.ph/'
});

const CAP_THRESHOLD_CENTAVOS = 1_000_000; // PHP 10,000.00 / month
const MAX_PHP_CENTAVOS = 100_000_000; // PHP 1,000,000.00 sanity ceiling
const MAX_ADVANCE_MONTHS = 1;
const MAX_DEPOSIT_MONTHS = 2;

const CAP_RATES = Object.freeze({
  '2026': Object.freeze({ year: 2026, bps: 100, pct: 1.0, resolution: 'NHSB Res. No. 2024-01' }),
  '2025': Object.freeze({ year: 2025, bps: 230, pct: 2.3, resolution: 'NHSB Res. No. 2024-01' })
});

const UNIT_TYPES = new Set(['residential', 'boarding_dorm', 'commercial_shortterm']);
const OCCUPANCY_TYPES = new Set(['existing', 'new_tenant']);

function toCentavos(val, fallback = 0) {
  if (val === '' || val === null || val === undefined) return fallback;
  const cleaned = typeof val === 'string' ? val.replaceAll(',', '').trim() : val;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_PHP_CENTAVOS, Math.max(0, Math.round(n * 100)));
}

function clampCentavos(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_PHP_CENTAVOS, Math.max(0, Math.round(n)));
}

function parseUtcDate(isoStr) {
  if (typeof isoStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utcMs;
}

function daysBetweenUtc(startIso, endIso) {
  const startMs = parseUtcDate(startIso);
  const endMs = parseUtcDate(endIso);
  if (startMs === null || endMs === null || endMs < startMs) return null;
  return Math.round((endMs - startMs) / 86_400_000);
}

function toUtcIsoDate(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '1970-01-01';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isLawReviewDue(now = new Date()) {
  const todayIso = toUtcIsoDate(now);
  const todayMs = parseUtcDate(todayIso);
  const dueMs = parseUtcDate(LAW_META.reviewDue);
  if (todayMs === null || dueMs === null) return false;
  return todayMs >= dueMs;
}

function normalizeConfig(input = {}) {
  const capYear = Object.hasOwn(CAP_RATES, String(input.capYear)) ? String(input.capYear) : '2026';
  const occupancy = OCCUPANCY_TYPES.has(input.occupancy) ? input.occupancy : 'existing';
  const unitType = UNIT_TYPES.has(input.unitType) ? input.unitType : 'residential';
  const currentCentavos = clampCentavos(input.currentCentavos, 850_000);
  const proposedCentavos = clampCentavos(input.proposedCentavos, 880_000);
  const demandedAdvanceCentavos = clampCentavos(input.demandedAdvanceCentavos, 1_700_000);
  const demandedDepositCentavos = clampCentavos(input.demandedDepositCentavos, 1_700_000);
  const bankInterestCentavos = clampCentavos(input.bankInterestCentavos, 0);
  const deductionsCentavos = clampCentavos(input.deductionsCentavos, 0);
  const leaseStart = typeof input.leaseStart === 'string' && parseUtcDate(input.leaseStart) !== null ? input.leaseStart : '';
  const leaseEnd = typeof input.leaseEnd === 'string' && parseUtcDate(input.leaseEnd) !== null ? input.leaseEnd : '';
  const tenantName = typeof input.tenantName === 'string' ? input.tenantName.slice(0, 80) : '';
  const landlordName = typeof input.landlordName === 'string' ? input.landlordName.slice(0, 80) : '';
  const unitAddress = typeof input.unitAddress === 'string' ? input.unitAddress.slice(0, 120) : '';
  return {
    capYear,
    occupancy,
    unitType,
    currentCentavos,
    proposedCentavos,
    demandedAdvanceCentavos,
    demandedDepositCentavos,
    bankInterestCentavos,
    deductionsCentavos,
    leaseStart,
    leaseEnd,
    tenantName,
    landlordName,
    unitAddress
  };
}

function evaluateRentControl(input = {}) {
  const cfg = normalizeConfig(input);
  const cap = CAP_RATES[cfg.capYear];

  const hasValidCurrent = cfg.currentCentavos > 0;
  const isAmountCovered = hasValidCurrent && cfg.currentCentavos <= CAP_THRESHOLD_CENTAVOS;
  const isUnitTypeCovered = cfg.unitType !== 'commercial_shortterm';
  const isDepositCovered = isAmountCovered && isUnitTypeCovered;
  const isHikeCovered = isDepositCovered && cfg.occupancy === 'existing';

  // Cap increase strictly floored to centavos so legal cap percentage is never exceeded.
  const maxIncreaseCentavos = isHikeCovered
    ? Math.floor((cfg.currentCentavos * cap.bps) / 10_000)
    : 0;
  const maxLegalRentCentavos = isHikeCovered
    ? cfg.currentCentavos + maxIncreaseCentavos
    : cfg.proposedCentavos;

  const actualIncreaseCentavos = cfg.proposedCentavos - cfg.currentCentavos;
  const actualIncreasePct = cfg.currentCentavos > 0
    ? (actualIncreaseCentavos / cfg.currentCentavos) * 100
    : 0;

  const rentExcessCentavos = isHikeCovered
    ? Math.max(0, cfg.proposedCentavos - maxLegalRentCentavos)
    : 0;
  const annualRentExcessCentavos = rentExcessCentavos * 12;
  const isRentCompliant = !isHikeCovered || cfg.proposedCentavos <= maxLegalRentCentavos;

  // Deposit & advance check applies to covered residential units (RA 9653 Sec. 7).
  // Basis is legal monthly rent (or current/proposed when new tenant / exempt from hike cap).
  const depositBasisCentavos = isHikeCovered
    ? Math.min(cfg.proposedCentavos > 0 ? cfg.proposedCentavos : cfg.currentCentavos, maxLegalRentCentavos)
    : (cfg.proposedCentavos > 0 ? cfg.proposedCentavos : cfg.currentCentavos);

  const maxAdvanceCentavos = isDepositCovered ? depositBasisCentavos * MAX_ADVANCE_MONTHS : cfg.demandedAdvanceCentavos;
  const maxDepositCentavos = isDepositCovered ? depositBasisCentavos * MAX_DEPOSIT_MONTHS : cfg.demandedDepositCentavos;
  const maxUpfrontCentavos = maxAdvanceCentavos + maxDepositCentavos;

  const demandedUpfrontCentavos = cfg.demandedAdvanceCentavos + cfg.demandedDepositCentavos;
  const advanceExcessCentavos = isDepositCovered ? Math.max(0, cfg.demandedAdvanceCentavos - maxAdvanceCentavos) : 0;
  const depositExcessCentavos = isDepositCovered ? Math.max(0, cfg.demandedDepositCentavos - maxDepositCentavos) : 0;
  // RA 9653 Sec. 7 caps advance (1 mo) and security deposit (2 mo) independently.
  const upfrontExcessCentavos = isDepositCovered ? (advanceExcessCentavos + depositExcessCentavos) : 0;
  const upfrontNetDiffCentavos = isDepositCovered ? (demandedUpfrontCentavos - maxUpfrontCentavos) : 0;

  const isAdvanceCompliant = !isDepositCovered || cfg.demandedAdvanceCentavos <= maxAdvanceCentavos;
  const isDepositCompliant = !isDepositCovered || cfg.demandedDepositCentavos <= maxDepositCentavos;
  const isUpfrontCompliant = isAdvanceCompliant && isDepositCompliant;

  // Move-out security deposit refund computation
  const grossDepositPoolCentavos = cfg.demandedDepositCentavos + cfg.bankInterestCentavos;
  const netRefundCentavos = Math.max(0, grossDepositPoolCentavos - cfg.deductionsCentavos);
  const deductionShortfallCentavos = Math.max(0, cfg.deductionsCentavos - grossDepositPoolCentavos);
  const leaseDays = (cfg.leaseStart && cfg.leaseEnd) ? daysBetweenUtc(cfg.leaseStart, cfg.leaseEnd) : null;

  let overallStatus = 'compliant';
  if (!hasValidCurrent) {
    overallStatus = 'incomplete';
  } else if (!isDepositCovered) {
    overallStatus = 'exempt';
  } else if (!isRentCompliant || !isUpfrontCompliant) {
    overallStatus = 'violation';
  }

  return {
    config: cfg,
    cap,
    hasValidCurrent,
    isAmountCovered,
    isUnitTypeCovered,
    isDepositCovered,
    isHikeCovered,
    maxIncreaseCentavos,
    maxLegalRentCentavos,
    actualIncreaseCentavos,
    actualIncreasePct,
    rentExcessCentavos,
    annualRentExcessCentavos,
    isRentCompliant,
    depositBasisCentavos,
    maxAdvanceCentavos,
    maxDepositCentavos,
    maxUpfrontCentavos,
    demandedUpfrontCentavos,
    advanceExcessCentavos,
    depositExcessCentavos,
    upfrontExcessCentavos,
    upfrontNetDiffCentavos,
    isAdvanceCompliant,
    isDepositCompliant,
    isUpfrontCompliant,
    grossDepositPoolCentavos,
    netRefundCentavos,
    deductionShortfallCentavos,
    leaseDays,
    overallStatus
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    CAP_THRESHOLD_CENTAVOS,
    MAX_PHP_CENTAVOS,
    MAX_ADVANCE_MONTHS,
    MAX_DEPOSIT_MONTHS,
    CAP_RATES,
    toCentavos,
    clampCentavos,
    parseUtcDate,
    daysBetweenUtc,
    isLawReviewDue,
    normalizeConfig,
    evaluateRentControl
  };
}
