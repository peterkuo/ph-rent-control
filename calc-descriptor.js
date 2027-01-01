'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ph-rent-control",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PH",
    "jurisdiction": "PH-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "DHSUD / NHSB (RA 9653, NHSB Res. No. 2024-01)",
    "officialUrl": "https://dhsud.gov.ph/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Manila",
    "sources": [
      "Republic Act No. 9653 (Rent Control Act of 2009, extended through 2027-12-31 by RA 11571)",
      "NHSB Resolution No. 2024-01 (2025: 2.3% cap; 2026: 1.0% cap for residential units <= PHP 10,000/month)",
      "RA 9653 Sec. 7 (max 1 month advance rent + 2 months security deposit independently)"
    ],
    "exclusions": [
      "Exempts residential units renting above PHP 10,000/month, commercial spaces, hotels, motels, and newly constructed units",
      "Vacant units leased to new tenants are exempt from the annual % rent hike cap, though covered <= PHP 10,000 residential units remain subject to Sec. 7 1+2 limits"
    ],
    "assumptions": [
      "All monetary values operate in exact integer centavos (1 PHP = 100 centavos)",
      "Maximum legal increase floors to integer centavos so the statutory cap percentage is never exceeded"
    ]
  },
  "ruleSets": [
    {
      "id": "ph-ra9653-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "ph2025"
    },
    {
      "id": "ph-ra9653-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ph2026"
    }
  ],
  "format": {
    "currency": "PHP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "capYear",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "occupancy",
      "type": "enum",
      "options": [
        "existing",
        "new_tenant"
      ],
      "default": "existing",
      "privacy": "public",
      "required": true
    },
    {
      "id": "unitType",
      "type": "enum",
      "options": [
        "residential",
        "boarding_dorm",
        "commercial_shortterm"
      ],
      "default": "residential",
      "privacy": "public",
      "required": true
    },
    {
      "id": "currentRent",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "8500.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "proposedRent",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "8800.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "demandedAdvance",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "17000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "demandedDeposit",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "17000.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "bankInterest",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "deductions",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "emptyValue": "0",
      "privacy": "private",
      "required": false
    },
    {
      "id": "leaseStart",
      "type": "date",
      "default": "",
      "privacy": "private",
      "required": false
    },
    {
      "id": "leaseEnd",
      "type": "date",
      "default": "",
      "privacy": "private",
      "required": false
    },
    {
      "id": "tenantName",
      "type": "text",
      "default": "",
      "maxLength": 80,
      "privacy": "private",
      "required": false
    },
    {
      "id": "landlordName",
      "type": "text",
      "default": "",
      "maxLength": 80,
      "privacy": "private",
      "required": false
    },
    {
      "id": "unitAddress",
      "type": "text",
      "default": "",
      "maxLength": 120,
      "privacy": "private",
      "required": false
    }
  ],
  "presets": [
    {
      "id": "violation",
      "kind": "synthetic",
      "values": {
        "capYear": "2026",
        "occupancy": "existing",
        "unitType": "residential",
        "currentRent": "8500.00",
        "proposedRent": "8800.00",
        "demandedAdvance": "17000.00",
        "demandedDeposit": "17000.00",
        "bankInterest": "0.00",
        "deductions": "0.00"
      }
    },
    {
      "id": "compliant",
      "kind": "synthetic",
      "values": {
        "capYear": "2026",
        "occupancy": "existing",
        "unitType": "residential",
        "currentRent": "8000.00",
        "proposedRent": "8080.00",
        "demandedAdvance": "8080.00",
        "demandedDeposit": "16160.00",
        "bankInterest": "0.00",
        "deductions": "0.00"
      }
    },
    {
      "id": "exempt",
      "kind": "synthetic",
      "values": {
        "capYear": "2026",
        "occupancy": "existing",
        "unitType": "residential",
        "currentRent": "15000.00",
        "proposedRent": "16500.00",
        "demandedAdvance": "33000.00",
        "demandedDeposit": "33000.00",
        "bankInterest": "0.00",
        "deductions": "0.00"
      }
    }
  ],
  "params": {
    "ph2025": {
      "capRates": {
        "2025": {
          "bps": "230",
          "pctLabel": "2.3"
        },
        "2026": {
          "bps": "100",
          "pctLabel": "1.0"
        }
      },
      "capThresholdMinor": "1000000",
      "maxPhpMinor": "100000000",
      "maxAdvanceMonths": "1",
      "maxDepositMonths": "2",
      "bpsDenominator": "10000",
      "monthsPerYear": "12"
    },
    "ph2026": {
      "capRates": {
        "2025": {
          "bps": "230",
          "pctLabel": "2.3"
        },
        "2026": {
          "bps": "100",
          "pctLabel": "1.0"
        }
      },
      "capThresholdMinor": "1000000",
      "maxPhpMinor": "100000000",
      "maxAdvanceMonths": "1",
      "maxDepositMonths": "2",
      "bpsDenominator": "10000",
      "monthsPerYear": "12"
    }
  },
  "nodes": [
    {
      "id": "capBps",
      "op": "lookup.exact",
      "args": [
        "$p.capRates",
        "$in.capYear"
      ],
      "field": "bps"
    },
    {
      "id": "currentMinor",
      "op": "round.clamp",
      "args": [
        "$in.currentRent"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "proposedMinor",
      "op": "round.clamp",
      "args": [
        "$in.proposedRent"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "advMinor",
      "op": "round.clamp",
      "args": [
        "$in.demandedAdvance"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "depMinor",
      "op": "round.clamp",
      "args": [
        "$in.demandedDeposit"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "interestMinor",
      "op": "round.clamp",
      "args": [
        "$in.bankInterest"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "deductionsMinor",
      "op": "round.clamp",
      "args": [
        "$in.deductions"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPhpMinor"
    },
    {
      "id": "hasValidCurrent",
      "op": "logic.gt",
      "args": [
        "$n.currentMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "withinCeiling",
      "op": "logic.lte",
      "args": [
        "$n.currentMinor",
        "$p.capThresholdMinor"
      ]
    },
    {
      "id": "isAmountCovered",
      "op": "logic.and",
      "args": [
        "$n.hasValidCurrent",
        "$n.withinCeiling"
      ]
    },
    {
      "id": "isUnitTypeCovered",
      "op": "logic.ne",
      "args": [
        "$in.unitType",
        {
          "literal": "commercial_shortterm"
        }
      ]
    },
    {
      "id": "isDepositCovered",
      "op": "logic.and",
      "args": [
        "$n.isAmountCovered",
        "$n.isUnitTypeCovered"
      ]
    },
    {
      "id": "isExistingTenant",
      "op": "logic.eq",
      "args": [
        "$in.occupancy",
        {
          "literal": "existing"
        }
      ]
    },
    {
      "id": "isHikeCovered",
      "op": "logic.and",
      "args": [
        "$n.isDepositCovered",
        "$n.isExistingTenant"
      ]
    },
    {
      "id": "rawMaxIncrease",
      "op": "math.mulDivRound",
      "args": [
        "$n.currentMinor",
        "$n.capBps",
        "$p.bpsDenominator"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "maxIncreaseMinor",
      "op": "logic.if",
      "args": [
        "$n.isHikeCovered",
        "$n.rawMaxIncrease",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cappedNewRent",
      "op": "math.add",
      "args": [
        "$n.currentMinor",
        "$n.maxIncreaseMinor"
      ]
    },
    {
      "id": "maxLegalRentMinor",
      "op": "logic.if",
      "args": [
        "$n.isHikeCovered",
        "$n.cappedNewRent",
        "$n.proposedMinor"
      ]
    },
    {
      "id": "actualIncreaseMinor",
      "op": "math.sub",
      "args": [
        "$n.proposedMinor",
        "$n.currentMinor"
      ]
    },
    {
      "id": "rawRentExcess",
      "op": "math.sub",
      "args": [
        "$n.proposedMinor",
        "$n.maxLegalRentMinor"
      ]
    },
    {
      "id": "clampedRentExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawRentExcess"
      ]
    },
    {
      "id": "rentExcessMinor",
      "op": "logic.if",
      "args": [
        "$n.isHikeCovered",
        "$n.clampedRentExcess",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualRentExcessMinor",
      "op": "math.mul",
      "args": [
        "$n.rentExcessMinor",
        "$p.monthsPerYear"
      ]
    },
    {
      "id": "isRentWithinCap",
      "op": "logic.lte",
      "args": [
        "$n.proposedMinor",
        "$n.maxLegalRentMinor"
      ]
    },
    {
      "id": "notHikeCovered",
      "op": "logic.not",
      "args": [
        "$n.isHikeCovered"
      ]
    },
    {
      "id": "isRentCompliant",
      "op": "logic.or",
      "args": [
        "$n.notHikeCovered",
        "$n.isRentWithinCap"
      ]
    },
    {
      "id": "hasProposed",
      "op": "logic.gt",
      "args": [
        "$n.proposedMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fallbackRent",
      "op": "logic.if",
      "args": [
        "$n.hasProposed",
        "$n.proposedMinor",
        "$n.currentMinor"
      ]
    },
    {
      "id": "coveredDepositBasis",
      "op": "math.min",
      "args": [
        "$n.fallbackRent",
        "$n.maxLegalRentMinor"
      ]
    },
    {
      "id": "depositBasisMinor",
      "op": "logic.if",
      "args": [
        "$n.isHikeCovered",
        "$n.coveredDepositBasis",
        "$n.fallbackRent"
      ]
    },
    {
      "id": "cappedAdv",
      "op": "math.mul",
      "args": [
        "$n.depositBasisMinor",
        "$p.maxAdvanceMonths"
      ]
    },
    {
      "id": "cappedDep",
      "op": "math.mul",
      "args": [
        "$n.depositBasisMinor",
        "$p.maxDepositMonths"
      ]
    },
    {
      "id": "maxAdvanceMinor",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.cappedAdv",
        "$n.advMinor"
      ]
    },
    {
      "id": "maxDepositMinor",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.cappedDep",
        "$n.depMinor"
      ]
    },
    {
      "id": "maxUpfrontMinor",
      "op": "math.add",
      "args": [
        "$n.maxAdvanceMinor",
        "$n.maxDepositMinor"
      ]
    },
    {
      "id": "demandedUpfrontMinor",
      "op": "math.add",
      "args": [
        "$n.advMinor",
        "$n.depMinor"
      ]
    },
    {
      "id": "rawAdvExcess",
      "op": "math.sub",
      "args": [
        "$n.advMinor",
        "$n.maxAdvanceMinor"
      ]
    },
    {
      "id": "clampedAdvExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAdvExcess"
      ]
    },
    {
      "id": "advanceExcessMinor",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.clampedAdvExcess",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawDepExcess",
      "op": "math.sub",
      "args": [
        "$n.depMinor",
        "$n.maxDepositMinor"
      ]
    },
    {
      "id": "clampedDepExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawDepExcess"
      ]
    },
    {
      "id": "depositExcessMinor",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.clampedDepExcess",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "upfrontExcessMinor",
      "op": "math.add",
      "args": [
        "$n.advanceExcessMinor",
        "$n.depositExcessMinor"
      ]
    },
    {
      "id": "rawUpfrontNetDiff",
      "op": "math.sub",
      "args": [
        "$n.demandedUpfrontMinor",
        "$n.maxUpfrontMinor"
      ]
    },
    {
      "id": "upfrontNetDiffMinor",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.rawUpfrontNetDiff",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "notDepositCovered",
      "op": "logic.not",
      "args": [
        "$n.isDepositCovered"
      ]
    },
    {
      "id": "isAdvWithinCap",
      "op": "logic.lte",
      "args": [
        "$n.advMinor",
        "$n.maxAdvanceMinor"
      ]
    },
    {
      "id": "isAdvanceCompliant",
      "op": "logic.or",
      "args": [
        "$n.notDepositCovered",
        "$n.isAdvWithinCap"
      ]
    },
    {
      "id": "isDepWithinCap",
      "op": "logic.lte",
      "args": [
        "$n.depMinor",
        "$n.maxDepositMinor"
      ]
    },
    {
      "id": "isDepositCompliant",
      "op": "logic.or",
      "args": [
        "$n.notDepositCovered",
        "$n.isDepWithinCap"
      ]
    },
    {
      "id": "isUpfrontCompliant",
      "op": "logic.and",
      "args": [
        "$n.isAdvanceCompliant",
        "$n.isDepositCompliant"
      ]
    },
    {
      "id": "grossDepositPoolMinor",
      "op": "math.add",
      "args": [
        "$n.depMinor",
        "$n.interestMinor"
      ]
    },
    {
      "id": "rawNetRefund",
      "op": "math.sub",
      "args": [
        "$n.grossDepositPoolMinor",
        "$n.deductionsMinor"
      ]
    },
    {
      "id": "netRefundMinor",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNetRefund"
      ]
    },
    {
      "id": "rawShortfall",
      "op": "math.sub",
      "args": [
        "$n.deductionsMinor",
        "$n.grossDepositPoolMinor"
      ]
    },
    {
      "id": "deductionShortfallMinor",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawShortfall"
      ]
    },
    {
      "id": "bothCompliant",
      "op": "logic.and",
      "args": [
        "$n.isRentCompliant",
        "$n.isUpfrontCompliant"
      ]
    },
    {
      "id": "isViolation",
      "op": "logic.not",
      "args": [
        "$n.bothCompliant"
      ]
    },
    {
      "id": "statusIfCovered",
      "op": "logic.if",
      "args": [
        "$n.isViolation",
        {
          "literal": "violation"
        },
        {
          "literal": "compliant"
        }
      ]
    },
    {
      "id": "statusIfValid",
      "op": "logic.if",
      "args": [
        "$n.isDepositCovered",
        "$n.statusIfCovered",
        {
          "literal": "exempt"
        }
      ]
    },
    {
      "id": "overallStatus",
      "op": "logic.if",
      "args": [
        "$n.hasValidCurrent",
        "$n.statusIfValid",
        {
          "literal": "incomplete"
        }
      ]
    },
    {
      "id": "leaseSpan",
      "op": "date.days",
      "args": [
        "$in.leaseStart",
        "$in.leaseEnd"
      ],
      "includeStart": true,
      "includeEnd": false
    }
  ],
  "outputs": [
    {
      "id": "currentCentavos",
      "ref": "$n.currentMinor",
      "type": "money"
    },
    {
      "id": "proposedCentavos",
      "ref": "$n.proposedMinor",
      "type": "money"
    },
    {
      "id": "capBps",
      "ref": "$n.capBps",
      "type": "integer"
    },
    {
      "id": "hasValidCurrent",
      "ref": "$n.hasValidCurrent",
      "type": "boolean"
    },
    {
      "id": "isAmountCovered",
      "ref": "$n.isAmountCovered",
      "type": "boolean"
    },
    {
      "id": "isUnitTypeCovered",
      "ref": "$n.isUnitTypeCovered",
      "type": "boolean"
    },
    {
      "id": "isDepositCovered",
      "ref": "$n.isDepositCovered",
      "type": "boolean"
    },
    {
      "id": "isHikeCovered",
      "ref": "$n.isHikeCovered",
      "type": "boolean"
    },
    {
      "id": "maxIncreaseCentavos",
      "ref": "$n.maxIncreaseMinor",
      "type": "money"
    },
    {
      "id": "maxLegalRentCentavos",
      "ref": "$n.maxLegalRentMinor",
      "type": "money"
    },
    {
      "id": "actualIncreaseCentavos",
      "ref": "$n.actualIncreaseMinor",
      "type": "money"
    },
    {
      "id": "rentExcessCentavos",
      "ref": "$n.rentExcessMinor",
      "type": "money"
    },
    {
      "id": "annualRentExcessCentavos",
      "ref": "$n.annualRentExcessMinor",
      "type": "money"
    },
    {
      "id": "isRentCompliant",
      "ref": "$n.isRentCompliant",
      "type": "boolean"
    },
    {
      "id": "depositBasisCentavos",
      "ref": "$n.depositBasisMinor",
      "type": "money"
    },
    {
      "id": "maxAdvanceCentavos",
      "ref": "$n.maxAdvanceMinor",
      "type": "money"
    },
    {
      "id": "maxDepositCentavos",
      "ref": "$n.maxDepositMinor",
      "type": "money"
    },
    {
      "id": "maxUpfrontCentavos",
      "ref": "$n.maxUpfrontMinor",
      "type": "money"
    },
    {
      "id": "demandedUpfrontCentavos",
      "ref": "$n.demandedUpfrontMinor",
      "type": "money"
    },
    {
      "id": "advanceExcessCentavos",
      "ref": "$n.advanceExcessMinor",
      "type": "money"
    },
    {
      "id": "depositExcessCentavos",
      "ref": "$n.depositExcessMinor",
      "type": "money"
    },
    {
      "id": "upfrontExcessCentavos",
      "ref": "$n.upfrontExcessMinor",
      "type": "money"
    },
    {
      "id": "upfrontNetDiffCentavos",
      "ref": "$n.upfrontNetDiffMinor",
      "type": "money"
    },
    {
      "id": "isAdvanceCompliant",
      "ref": "$n.isAdvanceCompliant",
      "type": "boolean"
    },
    {
      "id": "isDepositCompliant",
      "ref": "$n.isDepositCompliant",
      "type": "boolean"
    },
    {
      "id": "isUpfrontCompliant",
      "ref": "$n.isUpfrontCompliant",
      "type": "boolean"
    },
    {
      "id": "grossDepositPoolCentavos",
      "ref": "$n.grossDepositPoolMinor",
      "type": "money"
    },
    {
      "id": "netRefundCentavos",
      "ref": "$n.netRefundMinor",
      "type": "money"
    },
    {
      "id": "deductionShortfallCentavos",
      "ref": "$n.deductionShortfallMinor",
      "type": "money"
    },
    {
      "id": "overallStatus",
      "ref": "$n.overallStatus",
      "type": "string"
    },
    {
      "id": "leaseDays",
      "ref": "$n.leaseSpan.calendarDays",
      "type": "integer",
      "required": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "maxLegalRentCentavos",
          "upfrontExcessCentavos"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "check",
      "report"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "PH-SPOT-01-8000-SAME",
      "PH-SPOT-02-10000-CEILING",
      "PH-SPOT-03-10001-EXEMPT",
      "PH-SPOT-04-5000-SAME",
      "PH-SPOT-05-8000-NEW-TENANT",
      "PH-2025-10000-CAP",
      "PH-2025-8503-FLOOR",
      "PH-SAMPLE-VIOLATION-8500",
      "PH-SEC7-SPLIT-ADV-2-DEP-0",
      "PH-EXEMPT-COMMERCIAL",
      "PH-REFUND-2025-365D",
      "PH-REFUND-2024-LEAP-29D",
      "PH-REFUND-SHORTFALL",
      "PH-INCOMPLETE-ZERO-RENT"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
