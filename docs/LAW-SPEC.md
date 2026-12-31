# LAW-SPEC: Philippines Rent Control Act 2026 1% Cap (`ph-rent-control`)

## 1. Metadata & Effective Window
- **App Slug**: `ph-rent-control`
- **Jurisdiction**: Philippines (PH — DHSUD / National Human Settlements Board)
- **Statute / Scheme**: Republic Act No. 9653 (Rent Control Act of 2009) & NHSB Resolution No. 2024-01 / 2026-02 — 1% Annual Rent Increase Cap for Residential Units <= PHP 10,000/month
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PHP (₱); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Department of Human Settlements and Urban Development (DHSUD / NHSB) | NHSB Resolution No. 2024-01 (1% Rent Increase Cap for 2025–2026 on Residential Units <= PHP 10,000/mo) | https://dhsud.gov.ph/ |
| S2 | Philippine News Agency (PNA) | NHSB Resolution Extending 1% Residential Rent Control Cap (2025–2027) | https://www.pna.gov.ph/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `currentMonthlyRentPhp` | number | `> 0` | `8000` | Existing monthly residential rent in PHP. |
| `sameTenant` | boolean | `true` \| `false` | `true` | Cap applies only when occupied by the same lessee upon renewal (vacated units may reset to market rent). |
| `proposedIncreasePct` | number | `>= 0` | `1.0` | Proposed annual rent increase (%). |

### 3.2 Core Statutory Constants (2026 NHSB Resolution, S1, S2)
1. **Covered Rent Ceiling**: Residential units with monthly rent **`<= PHP 10,000`** (`currentMonthlyRentPhp <= 10000`).
2. **2026 Statutory Cap**: Maximum **`1%`** (`0.01`) increase per year for the same tenant.
3. **Exemptions**: Units renting `> PHP 10,000/month`, vacated units leased to new tenants, and newly constructed units are exempt from the 1% statutory cap.

### 3.3 Exact Calculation Algorithm
```text
isCovered = (currentMonthlyRentPhp <= 10000) and sameTenant
maxIncreasePhp = isCovered ? round2(currentMonthlyRentPhp * 0.01) : null
maxNewRentPhp = isCovered ? round2(currentMonthlyRentPhp + maxIncreasePhp) : null
compliant = (not isCovered) or (proposedIncreasePct <= 1.0)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (PHP 8,000/mo same tenant -> 1% max increase = PHP 80 -> max new rent PHP 8,080)**: `currentMonthlyRentPhp=8000, sameTenant=true, isCovered=true, maxIncreasePhp=80, maxNewRentPhp=8080` (S1).
2. **Case 2 (PHP 10,000/mo exact ceiling same tenant -> 1% max increase = PHP 100 -> max new rent PHP 10,100)**: `currentMonthlyRentPhp=10000, sameTenant=true, isCovered=true, maxIncreasePhp=100, maxNewRentPhp=10100` (S1).
3. **Case 3 (PHP 10,001/mo exceeds PHP 10,000 threshold -> exempt from 1% cap)**: `currentMonthlyRentPhp=10001, sameTenant=true, isCovered=false, maxCapPct=0` (S1).
4. **Case 4 (PHP 5,000/mo same tenant -> 1% max increase = PHP 50 -> max new rent PHP 5,050)**: `currentMonthlyRentPhp=5000, sameTenant=true, isCovered=true, maxIncreasePhp=50, maxNewRentPhp=5050` (S1).
5. **Case 5 (PHP 8,000/mo vacated/new tenant -> exempt from 1% cap, market rate allowed)**: `currentMonthlyRentPhp=8000, sameTenant=false, isCovered=false, compliant=true` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Philippines RA 9653 & NHSB 2025-2026 1% rent increase cap for residential units <= PHP 10,000/mo across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B10 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` and `app.js` matched 2026 1% cap, PHP 10,000 ceiling, same-tenant rule, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
