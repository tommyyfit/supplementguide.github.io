# What 5.0.0 verifies, and what it does not

**28 December 2026 · candidate based on `e252ad3`.** Mobile, animation and translation QA can approve the interface. It cannot approve a supplement claim, establish product safety or clear an ingredient for personal use. **No ingredient claim was promoted by this audit.**

## Recount from the repository

| Layer | Result | Interpretation |
|---|---|---|
| Ingredient catalogue | 57 unique records; all 57 `needs_review`; none records a reviewer role or review date. The legacy lists contain 49 pairing labels and 16 conflict labels across 13 records with conflicts. | Historical text, not 49 verified pairings or 16 established interactions. An empty list does not imply safety. |
| References | Each ingredient stores two study links: 114 occurrences, 110 distinct URLs. Of those URLs, 108 are direct PubMed IDs, one is a PMC link and one is a publisher DOI. | Counts are not a measure of relevance or certainty; each claim needs its own review. |
| Product catalogue | 60 unique SKUs (30 per brand); 56 historical manufacturer-page checks and 4 source conflicts. 9 exact-variant URLs, 49 page-selected variants, 1 family page, 1 ambiguous variant. | Manufacturer context, not independent review. All 60 carry `not_independently_assessed` regulatory status. |
| Traceability | 164 stored product facts; 83 stored contribution mappings. 63 product source records (60 manufacturer pages, 1 manufacturer discussion, 2 other), each carrying the historical access date 2026-12-19. | A quantity matching its recorded source/field/basis/unit only establishes internal consistency. No labels or physical products were freshly authenticated here. |
| Actual calculator | Selecting each SKU individually: 42 produce at least one sourced total, 11 are not held but produce no mapped total, and 7 are held and produce none. | 4 stored source conflicts plus 3 application-level holds. Missing totals are **unknown**, never evidence of zero intake. |

The full product-by-product register and held SKUs are in [the existing data review](v5-data-review.md). The four root data snapshots are unchanged by this work.

## A link can resolve and still be the wrong source

The identity screen queried all 108 distinct direct PMIDs in PubMed. It returned titles for 106; **22407144** (curcumin) and **20436515** (lemon balm) were not returned on retry. Do not silently link a neighbouring ID. For the other two URLs, DOI and PMC lookup yielded article identities. This is a bibliographic screen, **not** assessment of the full text, effects, safety or complete literature for 57 ingredients.

| Stored ingredient | What the actual source is about | Disposition |
|---|---|---|
| #13 Caffeine Anhydrous | [19088583](https://pubmed.ncbi.nlm.nih.gov/19088583/) validates a carotid angiography simulator. [20205959](https://pubmed.ncbi.nlm.nih.gov/20205959/) studies antibodies to a malaria parasite protein. | Neither supports the caffeine entry. |
| #28 Vitamin K2 | [23525168](https://pubmed.ncbi.nlm.nih.gov/23525168/) investigates graphene/carbon nanotubes for energy-storage materials. | Reject this reference for K2. |
| #35 Probiotics | [28221993](https://pubmed.ncbi.nlm.nih.gov/28221993/) studies computer-vision surface reconstruction from shading. | Reject this reference for probiotics. |
| #53 NMN | [26701494](https://pubmed.ncbi.nlm.nih.gov/26701494/) concerns caddisfly species; the [original journal](https://mapress.com/zt/article/view/zootaxa.4057.4.1) confirms the subject. | Reject this reference for NMN. |
| #54 Fadogia agrestis | The stored [PMC article](https://pmc.ncbi.nlm.nih.gov/articles/PMC5278660/) studies a fenugreek seed extract, not the named plant ([PubMed](https://pubmed.ncbi.nlm.nih.gov/28138310/)). | Wrong intervention. |
| #6 EAA | [21297567](https://pubmed.ncbi.nlm.nih.gov/21297567/) tests BCAAs in seven subjects after glycogen depletion. [20300014](https://pubmed.ncbi.nlm.nih.gov/20300014/) describes a high-BCAA supplement in eight resistance-trained men. | A related topic is insufficient to validate the stored, broader nine-EAA claim. Check the exact formulation, population and outcome. |

These examples are not a prevalence estimate, a complete rejection list or a judgment that a supplement is effective or ineffective.

## What must happen before changing a status

1. **Current release:** retain the raw archive but do not use unlinked legacy URLs as evidence in the detail view. A successful export, nicer card, translated terminology or a manufacturer-page check does not change scientific status.
2. **First review queue:** remove the examples above from consideration as support for their assigned claims; resolve missing IDs; then examine the 13 records containing historical conflict labels. A conflict label is a review lead, not a medical warning to copy. In parallel, only exact label/variant evidence can resolve the seven product calculation holds; that cannot resolve clinical questions.
3. **Per-claim decision:** follow the [existing evidence review methodology](evidence-review-methodology.md). Identify the exact claim, formulation, population and outcome; record the search and sources including contradictory results, uncertainties, reviewer role and date. Use a qualified reviewer for clinical interpretation. No source or insufficient evidence is a valid outcome.
4. **Before the first public clinical promotion:** the present UI trusts a record-wide flag for descriptions, benefits, dose and timing. Implement and test a claim-to-source contract first: approving one claim must not expose sibling fields, relationships, or an entire record. A matching title alone, a plausible abstract or a single checked claim must not flip the whole flag.

**Reproduce the offline checks:** `node --test tests/evidence-boundary.test.mjs tests/v5.test.mjs tests/release-hardening.test.mjs`. These exercise snapshot integrity, mapped sources, calculation holds and whether pending legacy citations escape through the actual detail renderer. They do not repeat live PubMed lookup or constitute clinical review.
