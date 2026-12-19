# Supplement Guide data standard v2.0.0

## Purpose

The catalogue is a source-aware reference dataset, not a medical recommendation engine. It must preserve the difference between an ingredient, a branded product, a package variant, a manufacturer serving, an evidence-based reference and a legal limit.

## Core entities

- Ingredient: canonical substance in the existing ingredient catalogue. It is not a retail product.
- Brand: factual identity, official domain and official links. A brand name does not prove the legal manufacturer or distributor.
- Product: a manufacturer-branded formulation with its own stable ID.
- Variant: exact flavour, strength, pack size, delivery form or SKU. Family pages must not be presented as exact SKU evidence.
- Source: a URL, publisher, source type, access date and the exact fields it supports.
- Fact: a manufacturer-stated amount with unit and basis. Facts are not automatically personal doses.
- Contribution: an explicitly mapped amount from one manufacturer serving to one canonical ingredient or nutrition component.
- Regulatory rule: a jurisdiction-specific rule with its exact plant part, standardisation, amount basis, unit, effective date and primary legal source.
- Verification: status of the source and variant, separate from scientific review and legal review.

## Required distinctions

1. productType is food, food_supplement or unknown. A manufacturer category label is stored separately and is not represented as an independent legal conclusion.
2. variantVerificationStatus is exact_variant_url, page_selected_variant, family_page_only, ambiguous_variant or source_unavailable.
3. verification.status is separate from regulatoryReviewStatus. A manufacturer page check is not a label audit, laboratory test, safety assessment or legal clearance.
4. Every amount has a unit and a basis. Do not mix per-serving, per-capsule, per-100g or daily-dose values.
5. amountKind distinguishes compound mass, elemental mineral amount, fatty-acid amount, protein nutrient amount and other active amounts. Do not convert compound mass into elemental amount without a validated stoichiometric/formula mapping.
6. contributionType separates supplement-active contributions from nutrition contributions such as protein.
7. Every manufacturer serving, numeric fact and contribution must reference a source ID and exact source field listed in that source's supports array. A contribution must also reference an existing ingredient, a positive amount, a supported basis and an allowed verification status. CI validates these links and the complete product dataset against the JSON Schema.
8. Source-conflicted products and products with ambiguous/family-only variants are not automatically included in verified totals.
9. Contributions are grouped only when ingredient reference, component, unit and amount kind match. No silent unit conversion or cross-form summation.
10. A manually selected ingredient and a product-derived contribution are kept separate until the standalone ingredient has a structured dose. The UI warns only when canonical ingredient references match; name/token similarity is never treated as an ingredient overlap or interaction.
11. Legacy confidence labels and free-text synergy/conflict lists are not evidence grades or clinical relations. They are retained only as unverified historical metadata and are never used by the decision logic.

## Evidence review and interactions

The default state for legacy ingredient records is needs_review. A record may become reviewed only when the reviewed claims are scoped, the supporting sources are attached, and the review date and reviewer role are recorded. The old high/medium/low fields have no published scoring method and must not be interpreted as evidence certainty.

Pairings and interactions are separate structured records. A reviewed relation must include exact target item IDs, source IDs, review date and reviewer role. A name match, free-text label or legacy synergy/conflict string never creates an interaction. Missing records do not establish safety.

## Source and verification statuses

| Field | Status | Meaning |
|---|---|---|
| verification.status | manufacturer_page_checked | Public manufacturer page checked on the recorded date |
| | label_checked | Exact package label checked; retain pack/variant evidence |
| | independently_verified | Independent verification recorded with evidence |
| | source_conflict | Conflicting values or classification; excluded from automatic totals |
| | pending / not_verified | Not ready for numeric use |
| variantVerificationStatus | exact_variant_url | URL identifies the exact variant |
| | page_selected_variant | Page visibly showed the selected variant at access time |
| | family_page_only | Product family page does not lock the selected SKU |
| | ambiguous_variant | Multiple variants/rows cannot be mapped confidently |
| | source_unavailable | Source could not be checked |

## Contributions and totals

A contribution is stored per manufacturer serving. The application multiplies it by the selected serving count only when:
- the product is not source-conflicted;
- the variant is exact or explicitly selected on the page;
- the contribution source ID belongs to the product;
- the contribution references a known ingredient;
- the contribution status is manufacturer-page, label or independent verification;
- the unit, component and amount kind are explicit.

This is a product-derived subtotal, not a complete daily intake. Food intake, standalone ingredient doses, medicines and other sources are not automatically included. The app must say so.

## Regulatory data

A legal maximum is not a recommended dose or a general tolerable upper intake level. The evaluator requires an exact match for substance key, plant part, standardisation, amountBasis, unit and daily-dose basis. No match means no_rule_found, never "legal" or "safe". within_listed_maximum means only that the supplied value is below that one listed maximum.

## Brands, marks and images

Brand names are used only to identify products. No affiliation, sponsorship, endorsement or partnership is implied. Do not copy logos, product photography, label artwork or marketing copy without permission or a suitable licence. Product pages are linked to their publishers. Third-party trademarks and content remain with their owners.

## Health claims and scientific content

Store claim text only when needed for review, together with the exact authorised claim reference, conditions of use, jurisdiction and review status. Do not convert manufacturer marketing into a scientific conclusion. Research references must identify the population, form, dose, outcome and limitations.

## Compatibility and migration

The existing ingredient-only stack remains unchanged. Product selections are stored separately as productStack: [{ productId, servings }]. Older backups without productStack remain valid and load as an empty product selection. New backups and share links include only ingredient IDs and product IDs with serving counts. Demographic fields are ignored during legacy import and are no longer stored, exported or shared.

## Validation

Run npm run verify. The checks validate JavaScript syntax, dynamic module paths, source provenance, product/ingredient references, variant statuses, contribution eligibility, evidence-review metadata, privacy migration, timing defaults, reviewed-only relations, the 20-entry Czech screening dataset and the v2 schema structure.