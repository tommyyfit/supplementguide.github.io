# Supplement Guide

## V5.0.6 · Atlas product cards

- A category-colored card catalogue with clear product identity and up to two recorded per-serving facts.
- Flavor, full source context and check dates remain in expandable details; safety and classification warnings remain visible.
- Grid is the fresh-install default, existing preferences and personal data are preserved.

## V5.0.5 · Category-first catalogue

- Clearly separated category sections, consistent category colors and icons, visible quick category filters on phones and desktop.
- Stronger product typography and category badges in list, grid and static directory. No change to source records, review holds or personal data.

## V5.0.4 · Compact catalogue

- Stable footer link to the brand-grouped, alphabetical static directory; offline directory and stylesheet.
- More compact interactive product rows with accessible quick actions, expandable label facts and visible warnings.
- Existing product, clinical review and local data remain unchanged.

## V5.0.3 · Search, discovery and accessibility

- Multi-word bilingual search, accessible suggestions, label-based product form/status/type filters and category/brand/check-date ordering.
- Enhanced product index with source-backed previews, clearer warning states and responsive desktop/mobile filters.
- 60 generated product pages, no-JavaScript directory, canonical metadata, truthful Product JSON-LD and sitemap. [Architecture and limitations](docs/v5.0.3-product-pages.md).
- Lazy release history, versioned offline shell, and unchanged source data. [Performance measurements](docs/v5.0.3-static-performance.md).

## V5.0.2 · Product-first workspace

- Product-only index, linked ingredient references in product details, additional type, source-status and plan filters.
- Modern glass-inspired settings, clearer plan naming, responsive footer navigation and restrained motion.
- Catalogue data and evidence status unchanged.

## V5.0.1 · Mobile, motion and evidence clarity

- Improved mobile touch targets, filters and routine controls; refined reduced-motion-aware feedback.
- Consistent Czech/English labels for backups, imports and restore confirmations. Historical references without reviewed claim linkage are not displayed as evidence. All 57 legacy records remain pending review.
- Versioned offline cache update preserves existing state and profiles. See [UI3 candidate verification](docs/v5.0.0-ui3-validation.md) and [clinical review boundary](docs/clinical-review-boundary-5.0.0.md).

## V5.0.0 · Library and product comparison

A bilingual, local-first ingredient library, product comparison tool and daily checklist. No account, backend or application package installation is required. Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Use HTTPS for non-loopback hosting. Opening index.html directly is unsupported.

- Compare up to three ingredients or three product variants. Filter by brand and category, search in Czech and English and switch between lists and cards.
- The stack preserves existing identifiers. Use Settings to back up profiles, preferences and routine history before an upgrade. A shared link contains only the plan. It remains readable by anyone who receives it.
- Label totals now enforce field-level matches and hold three additional products for manual checks. All 57 legacy ingredient records remain pending review. The underlying data files match 4.9.0.
- The shell uses native modules, local SVGs and scoped offline caching. Historical notes remain below and in updates.js.

Read the [release report](docs/v5.0.0-release-status.md), [architecture](docs/v5-architecture.md), [component inventory](docs/v5-components.md) and [data review](docs/v5-data-review.md) before distribution.

## V4.6.4 — Interface and backups

- Stack return shortcut, calmer sticky search, settings-only version number, SVG interface icons, and wider release notes.
- Fix settings event delegation, visible density/text-size adjustments, faster theme changes, and expanded bilingual controls.
- Full backup actions in Settings include the plan, routine, saved profiles and display preferences. Restore asks for confirmation; backup files are local and unencrypted.
- Unreviewed claims remain hidden; review information is available in details instead of repeated on every catalogue card. Historical release notes remain in English.

## V4.6.3 — Settings and installation

- Moved installation into Settings → Application; the main toolbar never shows an install button.
- Browser-native installation when available, manual instructions otherwise, and installed/offline status without claiming installation prematurely.
- Localized mobile stack controls after switching languages, sticky settings header, clearer touch targets, and hidden-state fixes.
- Updated browser acceptance tests to cover install placement, prompt cancellation, and settings controls. A simulated prompt is not a native device installation test.
- Catalogue, evidence status and local plan/backup formats are unchanged. Scientific review, source rights and real-device installation checks remain open.

## V4.6.2 — release candidate

Record supplement selections, compare catalogue entries and track a daily checklist. No account is required. Ingredient claims await review; unreviewed presets are disabled. Product label data is a recorded snapshot, not independent testing.

- Daily checklist refreshes when the local date changes.
- Import requires confirmation before replacing different existing data.
- Offline cache installation bypasses stale HTTP caches; open tabs reload on worker activation.
- Browser CI includes Chromium, Firefox and WebKit. The V4.6.2 merge passed 68 automated checks and nine browser acceptance scenarios on Chromium, Firefox and WebKit.

See `docs/v4.6.2-release-status.md` for evidence and outstanding release gates.

## V4.6.1 — Public Release Hardening (release candidate)

- Hides unreviewed dosage and timing across detail, comparison and exports; unreviewed ingredients start unassigned in the routine. Manual choices and all catalogue records are preserved.
- New users get Czech for Czech browser locales and English otherwise. Existing language preferences are retained.
- Shared plans omit unrelated URL parameters, support the full catalogue and require confirmation before replacing a different current selection.
- Version-coherent offline HTML, deployment-scoped caches and PNG installation icons.
- See `docs/v4.6.1-release-status.md` for verified checks and outstanding release gates.


## V4.6.0 — Personal Daily Routine & Adherence

- Turns the static stack schedule into an editable daily routine covering selected ingredients and products.
- Adds per-item time-slot overrides while preserving catalogue timing as the default for ingredients; products remain unassigned until the user chooses.
- Adds a daily completion checklist, live progress percentage and a confirmation-protected reset for the current day.
- Adds a seven-day view based only on days actually recorded; unrecorded days are not treated as missed.
- Keeps routine settings and up to 30 days of completion history in browser-local storage and includes them in JSON backups.
- Keeps routine history out of share links; sharing still exposes only the selected ingredient and product IDs.
- Adds a clean print / Save as PDF layout and includes the new module and stylesheet in the offline PWA shell.
- Preserves the existing 57 ingredient records, 60 product records, provenance, regulatory metadata and prior stack formats.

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

The first-party app shell can load offline after the service worker has installed successfully. External manufacturer and study links still require a network connection. Browser print-to-PDF uses the operating system's print dialog. Daily routine overrides and up to 30 days of completion history remain in browser-local storage; JSON backups include them, while share links exclude them.

## Development

Requires Node.js 20 or later. The CI configuration uses Node.js 26.

    npm run check
    npm test
    npm run verify

The app can run on a static host including GitHub Pages. No account or application backend is required.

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
- docs/v4.6.0-daily-routine.md
- docs/technical-audit-v4.3.0.md
- docs/v4.4.0-modernization-plan.md
- LICENSING.md

Brand names are used for factual product identification only. No affiliation or endorsement is implied. No manufacturer logos or product images are copied.

The repository currently has no licence. Public visibility does not grant reuse rights. Do not represent the project as fully open-source until the owner confirms the licence and rights to the code and data.
