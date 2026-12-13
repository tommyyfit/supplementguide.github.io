# Supplement Guide

A local-first supplement reference and stack planner by tommyy.fit.

## Source layout

- `index.html` — application shell and interface.
- `script.js` — compatibility loader that loads the classic scripts in a fixed order.
- `js/app-*.js` — maintained application logic, split by responsibility.
- `supplements.js` — static supplement catalogue data.
- `translations.js` — Czech and English interface strings.
- `updates.js` — release notes.

The files in `js/` are the application source of truth. Do not copy application logic back into a monolithic bundle.

## Local data

Stacks, profile preferences and saved stack profiles are stored in the browser's local storage. They are not synced to an account or server. Browser storage can be unavailable or cleared; use the JSON export to keep a separate backup.

Shared stack links contain the selected supplement IDs, weight and gender. Anyone with the link can read those values, so share it only when you are comfortable disclosing them.

## Guidance limitations

This is an informational organizer, not a medical device or personalized clinical recommendation. Catalogue dosage fields are general references, not individualized prescriptions. Timing groups are heuristic. Pairing, conflict and evidence labels are editorial catalogue metadata; they are not a complete drug–supplement interaction checker, formal evidence grading, or a safety/effectiveness score. Absence of a warning does not establish that a combination is safe.

The supplement catalogue still needs a separate source-by-source review for current evidence, dosage context, contraindications and source quality before it should be presented as clinically comprehensive.
