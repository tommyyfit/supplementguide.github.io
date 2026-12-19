# Technical audit — V4.3.0 working branch

Audit target: tommyyfit/supplementguide.github.io  
Working branch: improve/supplement-guide-v4-3-0  
Base: main / V4.2.3  
Audit date: 2026-12-19

## Source-of-truth decision

This repository is the authoritative working project. TOMMYY-STORAGE archives are not used as the implementation baseline. The existing application, data and design are preserved; work is developed on the PR branch, not directly on main.

## Baseline facts

- 57 legacy ingredient records.
- 8 curated product records: four GymBeam and four Vilgain.
- 20 Czech Annex 1 screening rules, matching 15 plant conditions and 5 other-substance conditions in the 368/2024 amendment.
- Existing app is a static browser application with local state and share/export features.
- The original PR contained a malformed literal newline in js/app-modal.js that prevented JavaScript parsing and stopped CI before tests.

## Findings and changes

1. Fixed the malformed JavaScript in app-modal.js.
2. Added a separate productStack state; ingredient IDs remain unchanged.
3. Added product selection, serving adjustment, removal and product-derived totals.
4. Added product selections to local state, saved profiles, JSON backup/import, share links and text/PDF export.
5. Added source/variant gates: source-conflicted products and family-page/ambiguous/unavailable variants are excluded from verified totals.
6. Added explicit food, food-supplement and unknown product types.
7. Added brand attribution and a non-affiliation notice. No manufacturer logos or images are used.
8. Added source-backed contributions for selected verified values; contribution amount, unit, basis, ingredient reference, source ID and amount kind are explicit.
9. Updated Czech regulatory screening to require exact amount basis as well as substance, plant part, standardisation, unit and daily-dose basis. All 20 Annex 1 amounts and forms were cross-checked against the Ministry of Agriculture's official 368/2024 amendment PDF; legal interpretation and product-level review remain separate release gates.
10. Added data standard v2, JSON Schema, source policy and regression tests.
11. Replaced uncalibrated confidence fields with explicitly historical metadata and stopped using legacy free-text synergy/conflict labels in application logic.
12. Limited interaction warnings and pairings to structured, reviewed, sourced relations; token/name similarity no longer produces health warnings.
13. Kept unknown timing in the anytime group.
14. Removed weight and sex from application state, UI, local profiles, backups, exports and share links. Legacy local keys are migrated and removed after successful persistence; legacy imports ignore these fields.
15. Added source-field provenance to every product serving, numeric fact and contribution, and validated the complete 8-product catalogue against the JSON Schema rather than checking only that the schema file exists.

## Product evidence status at audit time

| Product | Variant status | Data status | Automatic contribution |
|---|---|---|---|
| GymBeam creatine | page-selected 500 g unflavoured variant | manufacturer page checked | 5 g creatine monohydrate per serving |
| GymBeam magnesium | family page only | source conflict | excluded |
| GymBeam Omega 3 | page-selected 240-capsule variant | manufacturer page checked | EPA/DHA included |
| GymBeam Just Whey | page-selected 1 kg chocolate variant | classification/source conflict | excluded |
| Vilgain creatine 300 g | ambiguous variant | source conflict | excluded |
| Vilgain magnesium 90 caps | exact variant URL | manufacturer page checked | elemental magnesium included |
| Vilgain D3 + K2 | exact variant URL | source conflict about pump/label wording | excluded |
| Vilgain Whey unflavoured 1 kg | exact variant URL | manufacturer page checked; classification text conflict | protein included as nutrition only |

A manufacturer page check is not a physical label check, laboratory test, independent scientific review or legal clearance. Product values can change when manufacturers update pages or packaging.

## Automated verification

Latest GitHub Actions push and pull-request workflows for commit fc2de49 passed using actions/checkout@v7 and actions/setup-node@v7. The npm run verify job reports 57 ingredient records, 8 product records, 20 Czech screening rules, 28 JavaScript files, and 22 passing tests with zero failures.

The checks now validate the actual product dataset against the JSON Schema, require field-level source attribution for manufacturer servings, numeric facts and contributions, validate the dynamic module manifest, and cover privacy migration, legacy share/import handling, unknown timing and reviewed-only relations.

The suite also checks product/ingredient references, variant eligibility, product-stack totals, overlap warnings, all 20 Czech Annex 1 maxima and the exact regulatory amount basis.

## Not yet independently verified

- Full interactive browser E2E across desktop and mobile. Node tests do not replace browser E2E.
- Accessibility audit with assistive technology.
- Exact physical label photos/packaging for every SKU.
- Complete scientific review of all 57 legacy ingredient records. All remain needs_review; legacy high/medium/low labels are uncalibrated and not used.
- Full legal review of every product, claim and Czech/EU market obligation.
- Third-party licence and asset-rights clearance.

## Release decision

Keep the PR open and in draft until the remaining manual release gates are complete. CI is green, but the browser, physical-label, scientific, legal and licensing reviews are still pending. Do not merge to main or claim full open-source/legal readiness yet.