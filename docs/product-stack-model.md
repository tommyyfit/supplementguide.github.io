# Product plan and ingredient stack model

## State model

The existing state.stack remains a list of canonical ingredient IDs. It is not converted into product IDs.

Product selections are stored separately:

    productStack = [{ productId: "vilgain-magnesium-90", servings: 1 }]

- One product ID can appear only once.
- Serving count is normalised to quarter-serving increments, from 0.25 to 10.
- Maximum 60 selected product records.
- Hydration filters unknown IDs and normalizes amounts. Import rejects unknown products, duplicates and invalid increments before replacement. The earlier pre-release Omega 3 ID is migrated to the corrected 240-capsule record.
- Existing ingredient-only local storage, saved profiles, backups and share links remain backward-compatible.

## User flow

1. Catalogue card identifies brand, product name, variant, manufacturer category, serving, facts, source status and official page.
2. User adds the product to the plan. Default is one manufacturer serving.
3. Serving controls adjust by 0.25; the user can remove the product.
4. The sidebar shows selected products and known, source-backed contributions.
5. Product count is included in the existing stack count.
6. Clear-all clears both ingredient selections and product selections.

## What is counted

Only explicit contributions with a known record ID and matching fact, field, source, basis, quantity and unit can contribute. Product and contribution checks must pass. Family-only, ambiguous or conflicted records and additional review holds are excluded. A generic nutrient with an unsupported ingredient association is displayed separately without an ingredient overlap. For example, vegan protein must never imply whey. See [data review](v5-data-review.md).

Contributions are grouped by ingredient reference, component key, unit, amount kind and contribution type (nutrition versus supplement-active). Different units or chemical forms are not silently converted or merged.

The product-derived subtotal is not a complete dietary intake and is not a safety verdict. Standalone ingredient selections are not merged because their doses are not structured. When a product contribution overlaps a manually selected ingredient, the UI shows a warning.

## Exports and persistence

Product selections are included in local state hydration and persistence, saved stack profiles, JSON export/import, shareable stack links, TXT, clipboard and PDF export. Legacy data without productStack loads normally.

V4.4.0 expands the curated catalogue to 60 products. The product stack accepts up to 60 selected products so the selection limit matches the catalogue size.
