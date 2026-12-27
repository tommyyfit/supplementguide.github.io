# Supplement Guide 5.0.0 architecture

This is a static application with no framework, bundler, server persistence or runtime package installation. Serve the root directory over HTTPS or loopback HTTP. File URLs cannot load this module graph reliably.

## Start and boundaries

1. The local appearance script in the head reads the stored theme before paint. The document provides the semantic shell. Classic scripts at the end of the document publish the bilingual dictionaries, catalogue snapshots and screening data under their original names.
2. `js/app-entry.js` imports the core, adapters, features and PWA module. ES modules execute once per URL. The old `script.js` path forwards to this entry for compatibility. The shell loads the module entry directly.
3. `js/bootstrap.js` checks the data arrays and language dictionaries, composes a frozen UI API, installs comparison and command handlers, hydrates icon hosts and mounts the release notes. Initialization errors inside boot are reported in the catalogue. A missing entry module itself still requires a successful reload.
4. `js/app-core.js` owns constants, state, DOM references, hydration, sanitation, persistence and refresh. The existing `window.SG` namespace connects legacy feature registrations and VM fixtures. The new comparison and command modules receive SG explicitly. The static import graph is acyclic. Runtime callbacks still use SG for coordination.
5. The main catalogue switches between ingredients and products in place. Brand and category filters are views over local records. The original app has no separate brand routes, accounts or remote brand inventories. A mobile drawer moves the same stack DOM and returns it on close or desktop resize.

## Command and render flow

- Native form events, keyboard shortcuts, filtering and import selection live in `js/core/events.js`. `js/core/commands.js` allows only named button operations. A delegated handler restores focus after replacement and catches rejected operations. Routine, settings and dialog controllers own their scoped interactions.
- A selection mutates its own state array. `SG.syncUI()` persists, refreshes the active catalogue, calculates the plan, updates comparison and profiles. A completed restore calls `syncUI(false)` after its successful write. Search and category filters are transient. Search input is debounced by 120 ms.
- The keyed reconciler in `js/shared/components.js` renders trusted templates with escaped variable fields. It compares markup for each ID, reuses unchanged nodes and retains open product details. The legacy features still build some HTML strings. Never pass raw imported text as markup or an SVG path.
- `features/analysis.js` updates warnings, insights, the checklist and button states. It emits `planchange` with the combined count. Motion is optional, bounded after changes and paused when hidden. The SVG illustration is local.
- `features/catalogue.js` and `features/products.js` own filtering, sorting and domain rendering. Product quantities use matching source fields, basis, ingredient, component, mass kind, unit and contribution type. Separate review holds can exclude a label without modifying the original data. `features/comparison.js` maintains separate lists of up to three items. `features/ingredient-detail.js` filters reviewed relations. `features/regulatory.js` is a limited rule evaluator.
- `features/routine.js` tracks local calendar dates, a rolling 30-day log and seven-day summaries. `features/export.js` formats TXT, clipboard and printable views. `core/preferences.js` applies theme and localization. Feature-specific copy also lives in settings, PWA, product and routine controllers. New shared copy belongs in both dictionaries in `translations.js`.

## Data lifecycle

| Key | Contents | Compatibility |
|---|---|---|
| supplementGuideStateV43 | Plan, layout, comparison, preferences and profile fallback | Reads V42, V4, V41 and original state. Product comparison defaults to empty. |
| supplementGuideRoutineV1 | Slots and dated logs | Reads early embedded routine as fallback. |
| supplement_saved_stacks_v43 | Named profile selections and dates | Separate collection takes precedence. Reads v42, v4, v3 and v2. |
| themeMode, darkMode | First paint preferences | Retains the legacy dark flag. |
| sgSeenVersion | Most recently opened release notes | Independent of the service worker cache. |

Keep the origin unchanged during upgrades. Existing IDs and backup version 1 remain valid. The older Omega-3 alias is normalized on read. Demographic fields are dropped by the established migration. Legacy keys are removed only after successful replacement. Parse failures protect the affected keys from startup default writes. Quota errors during a batch trigger best-effort rollback. Browser storage cannot guarantee atomicity across tabs or process crashes. Syntactically valid but invalid fields can still be normalized or discarded.

Imports are capped at 512 KiB. Plan validation runs before confirmation. Full restores additionally check profile names, routine keys and preferences. An explicit full restore can replace a protected record. New share links use a URL fragment. Existing query links continue to load. Neither format is encrypted.

## Offline and operations

`service-worker.js` installs the enumerated same-origin shell into a version and scope specific cache. An installed worker serves coherent HTML and module versions. Only the app root, index and privacy page are handled as navigations. The URL lookup ignores asset query variants. Manufacturer pages require a connection. A failed installation leaves the previous active worker in charge. A missing cached module after installation fails closed.

`js/app-pwa.js` handles pending installs, waiting updates, offline indicators and controller changes. The worker waits for activation. The update button requests skip-waiting and the controller change reloads affected tabs. Unsubmitted edits can be lost on reload. Publish the entire tree together under one origin and scope. Never reuse a released cache version for changed shell bytes. Roll back by shipping the retained implementation with a fresh cache version and restoring a local backup if necessary. Keep earlier data keys and test a populated profile first.

## Extending the app

Add pure modules under shared or the owning feature and import them explicitly. Keep the compatibility scripts in their tested order. Register local shell imports in the worker and any new button action in the command map. Use the tokens in styles/tokens.css and add feature rules to the corresponding stylesheet. Structural CSS breakpoints remain media queries. Tailwind is a checked-in utility stylesheet. Verify new utilities exist or supply explicit CSS. Run the checks and browser scripts described in the release report.
