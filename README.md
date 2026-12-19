# Supplement Guide

A lightweight, privacy-first supplement and nutrition reference. The existing ingredient catalogue and personal ingredient stack remain the foundation. The product catalogue is an additional, source-aware layer.

## Current working scope

- Existing ingredient catalogue: 57 records. Presence in the catalogue does not mean scientific validation.
- Product catalogue: 8 curated product records from GymBeam and Vilgain.
- Product type distinguishes food, food supplements and unresolved classification.
- Product variant verification and source conflicts are explicit. The current product list is a small curated set, not a complete catalogue of either brand.
- Manufacturer servings, numeric facts and contributions carry field-level source references; unsupported or conflicted values are excluded from product-derived totals.
- Czech regulatory screening is limited to 20 entries from the cited annex; it is not legal clearance or a general safety assessment.

## Product plan

Products are added separately from standalone ingredients. The product plan supports serving adjustments, local persistence, saved profiles, JSON backup/import, share links and TXT/PDF export. Conflicted or insufficiently identified variants remain visible but are excluded from verified totals.

## Development

Requires Node.js 20 or later.

    npm run check
    npm test
    npm run verify

The project is a static browser application. Stack data stays in browser storage unless the user exports or shares it. No weight or sex data is collected, stored, exported or included in share links. Share links still disclose the selected ingredient and product IDs.

## Data and legal status

Read:
- docs/data-standard-v2.md
- docs/evidence-review-methodology.md
- docs/privacy-and-data-handling.md
- docs/data-source-policy.md
- docs/product-stack-model.md
- docs/legal-compliance-cz-eu.md
- docs/third-party-notices.md
- docs/open-source-readiness.md
- docs/release-checklist.md
- docs/technical-audit-v4.3.0.md
- LICENSING.md

Brand names are used for factual product identification only. No affiliation or endorsement is implied. No manufacturer logos or product images are copied.

The repository currently has no licence. Public visibility does not grant reuse rights. Do not represent the project as fully open-source until the owner confirms the licence and rights to the code and data.