# Release checklist

## Engineering

- [ ] Latest GitHub Actions push and pull-request runs pass.
- [ ] Static application loads with no console errors.
- [ ] Product add/remove and quarter-serving controls work on desktop and mobile.
- [ ] Legacy ingredient-only state and old JSON backups still load.
- [ ] Product-only state persists, exports, imports and shares correctly.
- [ ] TXT, clipboard and PDF exports include products and source-conflict warnings.
- [ ] Clear-all clears both ingredient and product selections.
- [ ] Old local-state and saved-profile keys are migrated without demographic fields.
- [ ] JSON backup, TXT/PDF export and share links contain no weight or sex fields.
- [ ] Legacy share links and backups ignore old demographic fields.
- [ ] Unknown timing remains in the anytime group.
- [ ] Legacy text-only synergy/conflict labels never create reviewed relations.
- [ ] Keyboard and screen-reader labels are checked.
- [ ] Responsive layout and contrast are checked in supported browsers.
- [ ] A real browser smoke/E2E test covers boot, search, catalogue views, add/remove, save/load, import/export, share, theme and language.

## PWA and offline

- [ ] Web app manifest is valid and the icon is available on the deployed path.
- [ ] Service worker installs and precaches every first-party application asset.
- [ ] A first visit works online; a later visit opens the app shell offline.
- [ ] Shared-stack URLs still apply their query payload when opened offline.
- [ ] A waiting service-worker update is applied only after the user chooses Update.
- [ ] Install prompt is shown only when supported by the browser.
- [ ] PDF export opens the browser print dialog and can be saved as PDF without a third-party runtime.

## Product data

- [ ] Product catalogue contains exactly 30 GymBeam and 30 Vilgain records.
- [ ] Every new product has an official manufacturer product-page URL and a verified serving source.
- [ ] Every displayed numeric fact and Smart Stack contribution cites a source field supported by that source.
- [ ] Product variant, package size and flavour match the selected official page.
- [ ] Mixed-form mineral blends are not incorrectly mapped to a single-form ingredient.
- [ ] CFU and enzyme activity units remain in their native units and are not converted into mass contributions.
- [ ] Manufacturer lab-test claims are distinguished from batch-specific reports and independent efficacy evidence.
- [ ] Existing source-conflict records remain flagged and excluded from unsupported totals.

- [ ] Exact package/variant verified for every record.
- [ ] Source IDs, publishers, access dates and supported fields are correct.
- [ ] Source conflicts resolved or remain excluded from totals.
- [ ] Compound mass and elemental amounts are not conflated.
- [ ] Food and food supplements are correctly distinguished.
- [ ] All numeric contributions have exact units, basis and ingredient references.

## Science and law

- [ ] Ingredient evidence review completed by qualified reviewers.
- [ ] Czech Annex 1 rules checked against the current consolidated official text.
- [ ] EU and Czech classification, labelling, claims and warnings reviewed.
- [ ] No rule match is not represented as safety or legal clearance.
- [ ] Product claims are checked against the EU Register and conditions of use.

## Open-source and release

- [ ] Owner approves licence and confirms rights to code, data and assets.
- [ ] Third-party notices and dependency licences are reviewed.
- [ ] Security and privacy documentation is current.
- [ ] PR is reviewed and approved.
- [ ] Merge to main and release are explicitly authorised.

## V4.6.0 routine release checks

- Confirm unreviewed ingredient timing is unassigned; reviewed catalogue timing is not an individual recommendation.
- Confirm product timing starts as unassigned and no schedule is inferred from manufacturer category.
- Check off an ingredient and a product; verify today's progress and the seven-day history update.
- Change a time slot, reload the app and confirm the override persists.
- Reset today's checks and confirm earlier recorded days remain unchanged.
- Export a JSON backup, inspect the `routine` section, then import it and verify entries and history.
- Confirm share links still contain only stack IDs and product serving selections, never routine logs.
- Print the routine to PDF on desktop and a narrow/mobile viewport.
- Verify the new module and stylesheet are available offline after a clean service-worker install.
- Keyboard-test checkboxes, time selectors, reset confirmation and print action; check light/dark and both locales.
