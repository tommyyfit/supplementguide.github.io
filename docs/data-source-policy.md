# Product data source and attribution policy

## Source priority

1. Exact package label for the selected SKU, when supplied or lawfully accessible.
2. Official manufacturer product page with the selected variant visible.
3. Official manufacturer support clarification, clearly identified as a discussion/support source.
4. Retailer or third-party source only as a lead, never as sole evidence for a final active amount unless independently corroborated.

## Required provenance

Every product source records a stable source ID, source type, canonical HTTPS URL, publisher, access date and the fields supported by that source. Every contribution references a source ID from the same product. Do not cite one product-family page as proof of a different variant.

## Conflicts and changing pages

If the page has multiple variants, inconsistent tables, ambiguous servings or a disagreement with a package label, set an explicit variant or source conflict. Keep manufacturer-stated information visible with a warning if useful, but do not include it in verified totals. Re-check the exact package before resolving the conflict.

A page can change after the recorded access date. Re-check amounts and selected variants whenever the product record is updated, and do not treat an old access date as current evidence.

## Brand and copyright

Use brand and product names only for factual identification. Link to official product pages. Do not copy logos, product photographs, label artwork, marketing copy or other protected material without permission or a suitable licence. No partnership, affiliation or endorsement is implied.

## Legal and scientific review

Manufacturer data is not independent scientific evidence or legal clearance. Legal status, authorised claims, novel-food status, warnings and labelling obligations require separate review for the relevant market.

## Field-level provenance

A source record is not enough by itself. Each manufacturer serving, numeric fact and calculated contribution must point to a `sourceId` and a `sourceField` that appears in that source record's `supports` list. A product page that supports identity does not automatically support a nutrient amount. CI checks the mapping; conflicting or unsupported facts stay out of verified totals.
