# Evidence review methodology

## Purpose

This methodology defines when a Supplement Guide ingredient or relationship may be shown as evidence-reviewed. It does not claim that any existing ingredient has passed review. The current 57 legacy records remain \`needs_review\`.

## Review states

- \`needs_review\`: imported legacy entry or incomplete evidence. No efficacy claim, personal dose recommendation, synergy or interaction conclusion may be presented as reviewed.
- \`reviewed\`: only the explicitly scoped claims have been checked, with evidence sources, a review date and a reviewer role recorded.
- \`not_enough_evidence\`: available evidence is insufficient or inconsistent for the claim.
- \`withdrawn\`: previously reviewed content was superseded or invalidated.

A reviewed status is not a blanket endorsement of an ingredient or proof of safety.

## Evidence hierarchy

For efficacy and health outcomes, assess evidence in context:
1. Current systematic reviews and meta-analyses of relevant human studies.
2. Well-designed randomized controlled human trials.
3. Prospective or retrospective observational human studies.
4. Mechanistic, in-vitro and animal evidence, used only to explain plausibility and never as proof of human benefit.

For manufacturer facts, use the exact package label or the official product page for the exact variant. For legal facts, use current primary legislation and authoritative regulator material.

Do not assign high/medium/low confidence without a published, consistently applied grading method. If a formal certainty framework such as GRADE is used later, document its domains, decision rules, reviewer process and claim-level result first.

## Minimum record for a reviewed ingredient claim

- Exact claim and intended population.
- Ingredient form, plant species/part and standardisation where relevant.
- Studied dose, duration and comparator.
- Relevant outcome and clinically meaningful effect, not only statistical significance.
- Evidence source IDs and stable URLs.
- Limitations, adverse effects and conflicts of interest.
- Review date and reviewer role.
- A statement of what the evidence does not establish.

A review of one claim must not automatically mark every benefit, dose, population or safety field as reviewed.

## Pairings and interactions

A reviewed relation must include:
- Exact target ingredient IDs.
- Relation type: pairing or interaction.
- Source IDs linked to the exact claim.
- Evidence summary and relevant forms/doses.
- Review date and reviewer role.
- Any known uncertainty or management note.

Free-text name matches, legacy synergy labels and category similarity are not evidence of an interaction. Missing records do not mean a combination is safe. The catalogue is not a complete drug-interaction checker.

## Dosing and timing

Keep manufacturer serving, studied dose, regulatory maximum and personal clinical advice separate. Do not infer an individual dose from body weight or sex unless the relevant evidence and product instructions explicitly support that calculation. Unknown timing belongs in \`anytime\`, not an invented morning slot.

## Change control

Any change from \`needs_review\` to \`reviewed\` requires a source-backed data change, a reviewer record and regression tests. Product page changes require rechecking the exact variant and access date. Do not promote an entire catalogue based on a general source or a single study.