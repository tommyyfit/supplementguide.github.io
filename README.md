# Supplement Guide

## V4.5.0 — Library Experience Redesign

- Rebuilds the library workspace with a clearer hierarchy, a dedicated catalogue hero and live inventory counts.
- Moves the personal stack to the right on desktop so the reference library is the primary workspace.
- Unifies search, sort, category, brand and ingredient/product navigation in one toolbar.
- Adds a persistent grid/list layout preference and clear-search/reset-filter controls.
- Redesigns ingredient cards for clearer review status and accessible actions; keeps legacy claims visibly pending review.
- Reworks product cards to show manufacturer serving facts first and move source notes, manufacturer classification and regulatory caveats into expandable details.
- Adds product category filtering and broader search across product, variant, brand, manufacturer classification and source notes.
- Preserves existing supplement/product records, evidence fields, stack IDs, exports, share links and browser-local storage.


A lightweight, privacy-first supplement and nutrition reference. The existing ingredient catalogue and personal ingredient stack remain the foundation. The product catalogue is a separate, source-aware layer.

## V4.4.1 interface and personalization update

- Adds a dedicated settings dialog in the top-right header with system, light and dark appearance modes.
- Adds persistent comfortable/compact density and standard/large text-size preferences.
- Reworks light and dark surfaces, contrast, controls, cards, dialogs and responsive spacing through a separate design layer.
- Keeps appearance preferences local to the current browser and preserves the existing stack, saved profiles, catalogue and import/export formats.
- Supports system theme changes live when the selected mode is System.

## V4.4.0 platform update

- Native JavaScript module entry point; no frontend framework or runtime bundler is required.
- Installable web app manifest and service worker with a first-party offline application shell.
- User-controlled service-worker updates; the app does not force-refresh an active session.
- Neutral sage-green design system, system-font stack, keyboard focus support and reduced-motion handling.
- Native browser print-to-PDF fallback; no eager third-party PDF runtime.
- Browser-local stack storage, JSON backup/import, native device sharing with clipboard fallback, share links and saved profiles remain supported.

## Current data scope

- Ingredient catalogue: 57 legacy records. Presence in the catalogue does not mean scientific validation; records without a documented review remain `needs_review`.
- Product catalogue: 60 curated product records — exactly 30 GymBeam and 30 Vilgain. V4.4.0 adds 52 records sourced from official manufacturer pages; this is not a complete catalogue of either brand.
- Product type distinguishes food, food supplements and unresolved classification.
- Product variant verification and source conflicts are explicit. Unsupported or conflicted values are excluded from verified totals.
- Manufacturer servings, numeric facts and contributions carry field-level source references.
- Czech regulatory screening is limited to 20 entries from the cited annex; it is not legal clearance or a general safety assessment.

## Data and privacy

The application is a static browser app. Stack data stays in browser storage unless the user exports or shares it. No weight or sex data is collected, stored, exported or included in share links. Share links still disclose selected ingredient and product IDs and may reveal supplement interests.

The first-party app shell can load offline after the service worker has installed successfully. External manufacturer and study links still require a network connection. Browser print-to-PDF uses the operating system's print dialog.

## Development

Requires Node.js 20 or later. CI currently verifies on Node.js 26 LTS.

    npm run check
    npm test
    npm run verify

The app is published as a static GitHub Pages site. No account or application backend is required.

## Data, legal status and licensing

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
- docs/v4.4.0-modernization-plan.md
- LICENSING.md

Brand names are used for factual product identification only. No affiliation or endorsement is implied. No manufacturer logos or product images are copied.

The repository currently has no licence. Public visibility does not grant reuse rights. Do not represent the project as fully open-source until the owner confirms the licence and rights to the code and data.
