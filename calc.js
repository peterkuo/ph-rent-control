'use strict';

// Single-engine calc.js backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json (RA 9653 & NHSB Res. No. 2024-01).
// All monetary calculations run on exact BigInt integer centavos (1 PHP = 100 centavos).

const _CK = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('ph-rent-control: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
}

const _ENGINE = _CK.createCalculatorEngine(_DESC);

const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl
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
  const raw = typeof val === 'number' && Number.isFinite(val) ? String(val) : val;
  if (typeof raw !== 'string') return fallback;
  const parsed = _CK.parseStrictInputNumber(raw, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    signed: false,
    min: 0n
  });
  if (parsed.status !== 'ok') return fallback;
  const maxBig = BigInt(MAX_PHP_CENTAVOS);
  const clamped = parsed.value > maxBig ? maxBig : parsed.value;
  return _CK.toSafeIntegerOrThrow(clamped);
}

function clampCentavos(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_PHP_CENTAVOS, Math.max(0, Math.round(n)));
}

function parseUtcDate(isoStr) {
  const res = _CK.parseStrictIsoDate(isoStr);
  if (res.status !== 'ok') return null;
  return Date.UTC(res.value.year, res.value.month - 1, res.value.day);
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
  const todayMs = parseUtcDate(toUtcIsoDate(now));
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

function _minorStr(centavos) {
  return _CK.formatMinorToDecimalString(BigInt(centavos), 2, '.');
}

function evaluateRentControl(input = {}) {
  const cfg = normalizeConfig(input);
  const cap = CAP_RATES[cfg.capYear];
  const evaluationDate = cfg.capYear === '2025' ? '2025-06-01' : '2026-06-01';

  const res = _ENGINE.evaluate({
    capYear: cfg.capYear,
    occupancy: cfg.occupancy,
    unitType: cfg.unitType,
    currentRent: _minorStr(cfg.currentCentavos),
    proposedRent: _minorStr(cfg.proposedCentavos),
    demandedAdvance: _minorStr(cfg.demandedAdvanceCentavos),
    demandedDeposit: _minorStr(cfg.demandedDepositCentavos),
    bankInterest: _minorStr(cfg.bankInterestCentavos),
    deductions: _minorStr(cfg.deductionsCentavos),
    leaseStart: cfg.leaseStart,
    leaseEnd: cfg.leaseEnd,
    tenantName: cfg.tenantName,
    landlordName: cfg.landlordName,
    unitAddress: cfg.unitAddress
  }, { evaluationDate });

  if (!res || !res.actionsAllowed || !res.snapshot) {
    throw new Error(`ph-rent-control calculation failed: ${res?.reason || 'unknown-error'}`);
  }

  const o = res.snapshot.outputs;
  const toInt = v => _CK.toSafeIntegerOrThrow(v);
  const actualIncreaseCentavos = toInt(o.actualIncreaseCentavos);
  const actualIncreasePct = cfg.currentCentavos > 0
    ? (actualIncreaseCentavos / cfg.currentCentavos) * 100
    : 0;

  let leaseDays = null;
  if (o.leaseDays !== null && o.leaseDays !== undefined) {
    leaseDays = toInt(o.leaseDays);
  } else if (cfg.leaseStart && cfg.leaseEnd && cfg.leaseStart === cfg.leaseEnd) {
    leaseDays = 0;
  }

  return {
    config: cfg,
    cap,
    hasValidCurrent: Boolean(o.hasValidCurrent),
    isAmountCovered: Boolean(o.isAmountCovered),
    isUnitTypeCovered: Boolean(o.isUnitTypeCovered),
    isDepositCovered: Boolean(o.isDepositCovered),
    isHikeCovered: Boolean(o.isHikeCovered),
    maxIncreaseCentavos: toInt(o.maxIncreaseCentavos),
    maxLegalRentCentavos: toInt(o.maxLegalRentCentavos),
    actualIncreaseCentavos,
    actualIncreasePct,
    rentExcessCentavos: toInt(o.rentExcessCentavos),
    annualRentExcessCentavos: toInt(o.annualRentExcessCentavos),
    isRentCompliant: Boolean(o.isRentCompliant),
    depositBasisCentavos: toInt(o.depositBasisCentavos),
    maxAdvanceCentavos: toInt(o.maxAdvanceCentavos),
    maxDepositCentavos: toInt(o.maxDepositCentavos),
    maxUpfrontCentavos: toInt(o.maxUpfrontCentavos),
    demandedUpfrontCentavos: toInt(o.demandedUpfrontCentavos),
    advanceExcessCentavos: toInt(o.advanceExcessCentavos),
    depositExcessCentavos: toInt(o.depositExcessCentavos),
    upfrontExcessCentavos: toInt(o.upfrontExcessCentavos),
    upfrontNetDiffCentavos: toInt(o.upfrontNetDiffCentavos),
    isAdvanceCompliant: Boolean(o.isAdvanceCompliant),
    isDepositCompliant: Boolean(o.isDepositCompliant),
    isUpfrontCompliant: Boolean(o.isUpfrontCompliant),
    grossDepositPoolCentavos: toInt(o.grossDepositPoolCentavos),
    netRefundCentavos: toInt(o.netRefundCentavos),
    deductionShortfallCentavos: toInt(o.deductionShortfallCentavos),
    leaseDays,
    overallStatus: String(o.overallStatus)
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
