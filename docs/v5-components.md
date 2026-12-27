# Component inventory for 5.0.0

The shared API lives in `js/shared`. The table also identifies feature-owned components that are intentionally scoped to a single workflow. Most shared DOM events are delegated. Native controls supply activation and disabled semantics.

| Component and owner | Responsibility and variants | State and accessibility | Dependencies and locations |
|---|---|---|---|
| icon, itemIcon, hydrateIcons · icons.js | Decorative SVG or category symbol, 12–96 px | Hidden from assistive technology. Host carries its accessible name. Invalid IDs and dimensions throw. | Frozen path registry, header, filters, cards, dialogs, routine, plan, tools |
| button · components.js | Icon, primary toggle, icon with label | Native button with escaped title and label, optional aria-pressed and disabled | icon, named commands, ingredient and product cards, comparison |
| stepper · components.js | Quarter-serving increment, decrement and optional removal | Localized output, item-specific control names, disabled at 0.25 and 10 | button, product cards and selected products |
| ingredientCard · components.js | Grid or list presentation | Separate detail, compare and plan controls. Pending claims hidden. | itemIcon, button, translations, catalogue |
| reconcile · components.js | Keyed list updates for both catalogues | Reuses unchanged controls and open product disclosures. Commands recover keyboard focus. | Escaped card renderers and stable IDs |
| Product card · features/products.js | Label facts, provenance, source status, category and brand | Checked, conflict, pending variant, selected. Native details and safe HTTPS anchors. | Brand map, review holds, button, stepper, catalogue |
| Toolbar · index.html, core/events.js | Search, clear, sort, category, brand, catalogue and layout | Pressed states, labelled select and input, slash and Ctrl/Cmd K shortcuts outside modals | catalogue, preferences, styles/catalogue.css |
| Empty result · features/catalogue.js | No matches and reset filters | Text feedback and real reset control | Used by both catalogues |
| Comparison · features/comparison.js | Selection bar and table for ingredients or products | Up to three selections, row and column headers, keyboard-scrollable region, Escape | components, overlays, reviewed relations and product status |
| present, dismiss, trapTabFocus · overlays.js | Manage temporary modal ownership, return focus and wrap Tab | Labelled modal, Escape, Tab and Shift Tab | Comparison and export. Focus helper also used by other modal controllers. |
| Confirmation and prompt · dialogs.js | Confirm replacement or deletion, enter profile name | Cancel, confirm, keyboard activation, focus restoration | Profile, import, reset and clear commands |
| Ingredient detail · features/ingredient-detail.js | Evidence, timing and source details | Reviewed and pending states, labelled close, return to card | Helpers and comparison, catalogue and routine |
| Plan panel · features/analysis.js and mobile-stack.js | Empty and populated stack, warning list and actions | Desktop sidebar or labelled mobile dialog, count, focus return | Same DOM on both layouts, products and routine |
| Routine item · features/routine.js | Checkbox, time slot selector and remove action | Checked, unchecked, assigned or unassigned. Item-specific labels. | Local daily log and selected plan |
| Routine progress · features/routine.js | Today and previous six days | Percent and progressbar state, distinguishes missing days from zero | Routine, print layout and reset |
| Preferences · features/settings.js | Theme, density, font size, installation, backup and restore | Pressed choices, modal focus and dismissal, install availability | preferences, storage and app-pwa |
| Notification · helpers.js, app-pwa.js | Transient feedback, persistent update/offline state | Live text, status region, available and pending actions | Plan, validation, sharing, install and update |
| Release notes · features/updates.js | Bilingual current release and history | Unread badge, labelled dialog, scrollable content, Escape | updates.js, sgSeenVersion |
| Export chooser · features/export.js | TXT download and browser print to PDF | Empty-plan guard, cancellable keyboard dialog, failure feedback | overlays, helpers, product and ingredient projections |

## Using the library

```js
import { button } from './js/shared/components.js';
import { icon } from './js/shared/icons.js';

const compare = button('compare', 1, 'compare', 'Compare creatine', { pressed: false });
const graphic = icon('search', 20);
```

The SVG renderer accepts a registry ID and integer size only. Every symbol uses the same 24-unit viewBox, rounded caps and joins, currentColor and 1.8-unit stroke. The app launcher artwork, decorative hero and optional canvas have different roles and are kept separate. Legacy icon strings in the frozen data are never used as interface markup.

Use a native button for input, a visible label or a contextual accessible name, and a real handler. Pass plain text into shared helpers. The internal string templates are intended for trusted code only. Test new symbols in both modes with tests/v5.test.mjs and scripts/browser-v5.py.
