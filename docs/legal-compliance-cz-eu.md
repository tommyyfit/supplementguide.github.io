# Czech and EU legal framework — scope and controls

This document is an implementation checklist, not a legal opinion or a declaration that any product is compliant.

## Primary legal sources

- Czech Decree No. 58/2018 Coll. on food supplements and food composition, including Annex 1: https://e-sbirka.gov.cz/sb/2018/58
- Amending Decree No. 368/2024 Coll. (effective 1 July 2025): https://e-sbirka.gov.cz/sb/2024/368
- Ministry of Agriculture official full-text page and Annex 1 PDF: https://mze.gov.cz/public/portal/mze/legislativa/pravni-predpisy-mze/uplna-zneni/vyhlaska-c-368-2024-sb
- Directive 2002/46/EC on food supplements: https://eur-lex.europa.eu/eli/dir/2002/46/oj
- Regulation (EC) No 178/2002 (General Food Law): https://eur-lex.europa.eu/eli/reg/2002/178/oj
- Regulation (EU) No 1169/2011 on food information to consumers: https://eur-lex.europa.eu/eli/reg/2011/1169/oj
- Regulation (EC) No 1924/2006 on nutrition and health claims: https://eur-lex.europa.eu/eli/reg/2006/1924/oj
- European Commission EU Register of nutrition and health claims: https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register

## What the current rule set does

regulatory-rules.js contains 20 narrowly scoped Czech Annex 1 screening entries: 15 plant conditions and 5 conditions for other substances. The amendment 368/2024 Coll. replaced Annexes 1 and 2 and is effective from 1 July 2025. The 20 amounts and forms in this dataset have been cross-checked against the Ministry of Agriculture's official amendment PDF. The evaluator requires an exact match for substance key, plant part or compound form, standardisation, amount basis, unit and per-daily-dose basis.

A result of within_listed_maximum only means the supplied value is below that particular listed maximum. It does not establish overall product legality, safety, label compliance, suitability or the absence of other rules. no_rule_found means only that this narrow dataset has no matching entry.

## Product classification

The manufacturer category label is preserved as a source statement. A conflicting or unclear label is classified as unknown or conflicting_manufacturer_fields, not guessed from marketing language. Food and food supplements remain distinct in the data model. This catalogue does not replace a market-specific classification review.

## Claims and labelling

Any health or nutrition claim must be checked against the applicable EU register and its conditions of use. Do not copy a marketing statement into the app as an authorised health claim. A legal review must consider exact ingredient form, quantity, target group, warnings, labelling, operator responsibilities and the relevant market.

## Required release gate

Before public release, a qualified Czech/EU food-law review should confirm the consolidated legal text, the 20 rule entries, all relevant forms and amount bases, product classification, claims and label wording. The current dataset is a limited screening layer and must remain labelled as such.