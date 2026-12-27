# PH Rent Control & Deposit

An offline-first compliance calculator for the **Philippine Rent Control Act (Republic Act No. 9653, extended through December 31, 2027 by RA 11571)** and **NHSB Resolution No. 2024-01**. Built for tenants and landlords in the Philippines (`data-region="PH"`).

- **Directory**: [Public Web Apps Directory](https://peterkuo.github.io/webApps/)
- **Legal Scope (2025–2026)**:
  - Covered residential units: monthly rent **₱10,000 or less** (apartments, houses, boarding houses, dormitories, rooms, bedspaces).
  - Annual rent increase caps for continuing tenants: **2.3% (2025)** and **1.0% (2026)** per NHSB Resolution No. 2024-01.
  - Upfront payment limits (RA 9653 Sec. 7): maximum **1 month advance rent** + **2 months security deposit**; deposit must be held in a bank under the lessor's name with earned interest returned at lease end.
  - Exempt cases: units above ₱10,000/month, commercial/short-term accommodations, and initial rent on vacant units leased to a new incoming tenant (still subject to Sec. 7 1+2 deposit limits if ≤ ₱10,000/month).
- **Privacy & Offline Use**: 100% local calculation in integer centavos, zero external CDNs, zero data uploads, print-ready A4 compliance notice, CSV export with UTF-8 BOM, and standalone `offline.html` (`Ctrl+S` / `⌘S`).

> **Disclaimer**: For local estimation reference only — not formal legal advice. Verify current NHSB/DHSUD circulars before formal proceedings or Barangay mediation.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## Author and license

Written under the pen name **TaiOne**. [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
