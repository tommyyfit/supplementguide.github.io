# Data review · 5.0.0

## Scope and preservation

The four root snapshots are byte-identical to the supplied 4.9.0 archive. The checks cover unique IDs, SKU and variant fields, units, serving references, HTTPS manufacturer sources, classification fields and explicit contribution provenance. Every one of the 83 mapped amounts matches a recorded fact on source ID, field, quantity, unit and basis. There are 164 facts. These checks only establish internal consistency.

The catalogue contains 30 GymBeam and 30 Vilgain products. Original status counts are 56 manufacturer-page checks and four source conflicts. Variant metadata lists nine exact URLs, 49 page selections, one family-only record and one ambiguous record. The snapshot classifies 53 supplements, five foods and two unresolved products. None of these counts constitutes an independent laboratory, clinical or legal assessment.

## Manufacturer spot checks and calculation holds

The 30 listed GymBeam product pages returned content during this review. A dynamic page may show a different package or flavour from the stored selection, including EAA. Page availability alone cannot validate a label. A request to the [Vilgain creatine page](https://vilgain.cz/vilgain-kreatin/bez-prichute-300-g-46888) returned HTTP 403. No fresh validation of Vilgain labels is claimed. Dates and original verification notes remain in products.js.

| Product | Reason to recheck the label | Calculation |
|---|---|---|
| [gb-zinc-bisglycinate-100tabs](https://gymbeam.cz/zinek-chelat-bisglycinat-100-tab-gymbeam.html) | The page lists other pack sizes and capsules. Check the 100-tablet label. | Excluded |
| [gb-beta-alanine-unflavoured](https://gymbeam.cz/beta-alanin-gymbeam.html) | Multiple serving sizes appear in the table. The amount of beta-alanine per serving is unclear. | Excluded |
| [gb-l-carnitine-tabs](https://gymbeam.cz/l-karnitin-tabs-gymbeam.html) | Directions mention one tablet at a time. The recorded serving is two. Check the exact pack. | Excluded |

The zinc page showed capsule packs of 90, 180 and 365 alongside tablet wording. The beta-alanine text referred to a 1.9 g scoop while the table showed multiple daily amounts and 2,800 mg. The carnitine instructions mentioned one tablet once or twice daily. The stored serving is two tablets. These discrepancies require a variant-specific label before lifting a hold. No alternate dose has been inferred.

One additional mapping was inconsistent. The Vegan Blend record lists no canonical ingredient IDs, yet the protein contribution points at ingredient 2, whey. The amount remains a separate nutrition fact. It cannot create a whey overlap. For multivitamins and electrolytes the calculation keeps nutrient and compound mass separate, including elemental magnesium versus carrier mass. Distinct keys can lead to separate lines for the same nutrient. There is no assumed equivalence of extracts, salts, nutrient forms or ingredient dosages.

## Product register

The status column is historical. A hold takes precedence over that status. The serving text is recorded manufacturer information. The last column indicates calculation eligibility at the record level.

| ID and manufacturer page | Recorded variant | Serving | Facts | Status | Variant check | Calculation |
|---|---|---|---:|---|---|---|
| [gb-creatine-500g](https://gymbeam.cz/100-kreatin-monohydrat-gymbeam.html) | Unflavoured · 500 g · pouch | 5 g (1 scoop) per serving. | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-magnesium-90](https://gymbeam.cz/magnezium-chelat-bisglycinat-gymbeam.html) | 90 capsules | 3 capsules per manufacturer page. | 2 | source_conflict | family_page_only | Hold |
| [gb-omega3-240](https://gymbeam.cz/omega-3-gym-beam.html) | 240 capsules · 120 servings (variant shown when checked) | 2 capsules as manufacturer daily serving. | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-just-whey-choc-1kg](https://gymbeam.cz/just-whey-gymbeam.html) | Chocolate milkshake · 1,000 g (variant shown when checked) | 30 g serving according to nutrition table. | 1 | source_conflict | page_selected_variant | Hold |
| [vilgain-creatine-300](https://vilgain.cz/vilgain-kreatin/bez-prichute-300-g-46888) | Unflavoured · 300 g | 5 g (1 scoop), unflavoured 300 g variant. | 1 | source_conflict | ambiguous_variant | Hold |
| [vilgain-magnesium-90](https://vilgain.cz/vilgain-horcik-bisglycinat/90-kapsli-42170) | 90 capsules | 3 capsules; 90 capsules contain 30 servings. | 1 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-d3k2-30ml](https://vilgain.cz/vilgain-vitamin-d3-k2/30-ml-42453) | 30 ml · pump dispenser | 2 pump presses = 0.2 ml per manufacturer support. | 2 | source_conflict | exact_variant_url | Hold |
| [vilgain-whey-unflavoured-1kg](https://vilgain.cz/vilgain-whey-protein-2/bez-prichute-1-000-g-44904) | Unflavoured · 1,000 g | 30 g serving according to nutrition table. | 1 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [gb-vitamin-c-1000-90tabs](https://gymbeam.cz/vitamin-c-1000-mg-gym-beam.html) | 1000 mg · tablets | 1 tablet according to the label | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-vitamin-d3-2000-120caps](https://gymbeam.cz/vitamin-d3-2000-iu-gymbeam.html) | 2000 IU · capsules | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-zinc-bisglycinate-100tabs](https://gymbeam.cz/zinek-chelat-bisglycinat-100-tab-gymbeam.html) | bisglycinate · 100 tablets | 1 tablet | 1 | manufacturer_page_checked | page_selected_variant | Hold |
| [gb-beta-alanine-unflavoured](https://gymbeam.cz/beta-alanin-gymbeam.html) | unflavoured · powder | 1 scoop (1.9 g), unflavoured variant | 1 | manufacturer_page_checked | page_selected_variant | Hold |
| [gb-electrolytes-tabs-90](https://gymbeam.cz/elektrolyty-tabs-gymbeam.html) | tablets · 3 tablets per serving | 3 tablets according to the label | 5 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-clear-whey-hydrate-peach-500g](https://gymbeam.cz/cisty-whey-hydrate-gymbeam.html) | peach iced tea · 500 g | 1 scoop (25 g) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-omega3-forte-90caps](https://gymbeam.cz/omega-3-forte-gymbeam.html) | 90 capsules · fish oil | 1 capsule (label values per capsule) | 3 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-triple-magnesium-90caps](https://gymbeam.cz/triple-magnesium-gymbeam.html) | 90 capsules · three-form magnesium blend | 2 capsules according to the label | 1 | manufacturer_page_checked | page_selected_variant | No mappings |
| [gb-probioten-60caps](https://gymbeam.cz/probioten-gymbeam.html) | 60 capsules · 10 billion CFU | 2 capsules according to the label | 2 | manufacturer_page_checked | page_selected_variant | No mappings |
| [gb-citrulline-malate-unflavoured](https://gymbeam.cz/citrulin-malat-gymbeam.html) | unflavoured · powder | 1 serving (6 g), unflavoured | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-true-whey-chocolate-1kg](https://gymbeam.cz/protein-true-whey-gymbeam.html) | chocolate · 1 kg | 1 serving (30 g) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-vegan-blend-chocolate-1kg](https://gymbeam.cz/protein-vegan-blend-gymbeam.html) | chocolate · 1 kg | 1 serving (30 g) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-ashwagandha-ksm66-90caps](https://gymbeam.cz/bio-ashwagandha-ksm-66r-gymbeam.html) | KSM-66 · 90 capsules | 1 capsule | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-eaa-unflavoured-500g](https://gymbeam.cz/eaa-gymbeam.html) | unflavoured · powder | 1 serving (12 g) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-tyrosine-120caps](https://gymbeam.cz/tyrosin-gymbeam.html) | 120 capsules | 2 capsules according to the label | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-l-theanine-90caps](https://gymbeam.cz/l-theanin-gymbeam.html) | 90 capsules | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-vitamin-b-complex-120tabs](https://gymbeam.cz/vitamin-b-complex-gymbeam.html) | tablets | 1 tablet according to the label | 0 | manufacturer_page_checked | page_selected_variant | No mappings |
| [gb-psyllium-caps-120caps](https://gymbeam.cz/psyllium-caps-gymbeam.html) | capsules | 3 capsules according to the label | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-vitamin-c-zinc](https://gymbeam.cz/vitamin-c-zinek-gymbeam.html) | tablets · vitamin C and zinc | 1 tablet | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-l-glutamine-unflavoured-500g](https://gymbeam.cz/l-glutamin-gym-beam.html) | unflavoured · 500 g | 1 serving (6 g) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-mct-oil-powder-250g](https://gymbeam.cz/mct-oilpowder-gymbeam.html) | powder · 250 g | 1 serving (10 g) | 5 | manufacturer_page_checked | page_selected_variant | No mappings |
| [gb-coq10-ubiquinol-60caps](https://gymbeam.cz/koenzym-q10-ubichinol-gymbeam.html) | ubiquinol · 60 capsules | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-taurine-unflavoured-250g](https://gymbeam.cz/taurin-gymbeam.html) | unflavoured · 250 g | 3 g per dose (manufacturer states a 1–3 g range) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-bcaa-instant-mango-500g](https://gymbeam.cz/bcaa-instant-gymbeam.html) | mango-maracuja · 500 g | 1 serving (6 g), mango-maracuja | 4 | manufacturer_page_checked | page_selected_variant | No mappings |
| [gb-vitamin-k2-90caps](https://gymbeam.cz/vitamin-k2-gymbeam.html) | 90 capsules | 2 capsules according to the label | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [gb-l-carnitine-tabs](https://gymbeam.cz/l-karnitin-tabs-gymbeam.html) | tablets · 2 tablets per serving | 2 tablets according to the label | 1 | manufacturer_page_checked | page_selected_variant | Hold |
| [vilgain-omega3-180caps](https://vilgain.cz/vilgain-omega-3) | 180 capsules | 1 capsule (label values per capsule) | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-multivitamin-complex-90caps](https://vilgain.cz/vilgain-multivitamin-complex) | 90 capsules · 3 capsules per serving | 3 capsules daily | 27 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-pure-electrolytes-360g](https://vilgain.cz/vilgain-pure-electrolytes) | unflavoured · 360 g | 1 scoop (3.6 g) in 500 ml water | 4 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-collagen-complex-pear-peach-300g](https://vilgain.cz/vilgain-kolagen-komplex/hruska-a-broskev-300-g-42353) | pear and peach · 300 g | 2 scoops (10 g) | 8 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-probiotics-60caps](https://vilgain.cz/vilgain-probiotika) | 60 capsules · 7 strains | 1 capsule daily | 1 | manufacturer_page_checked | page_selected_variant | No mappings |
| [vilgain-ashwagandha-90caps](https://vilgain.cz/vilgain-ashwagandha) | 90 capsules · 500 mg extract | 1 capsule | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-beta-alanine-120caps](https://vilgain.cz/vilgain-beta-alanin) | 120 capsules | 4 capsules (3.2 g beta-alanine) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-citrulline-malate-240g](https://vilgain.cz/vilgain-citrulin-malat/240-g-46797) | 240 g · powder | 1 serving (6 g) | 2 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-zinc-bisglycinate-90caps](https://vilgain.cz/vilgain-zinek) | 90 capsules | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-magnesium-malate-90caps](https://vilgain.cz/vilgain-horcik-malat/90-kapsli-43065) | 90 capsules | 1 capsule | 1 | manufacturer_page_checked | exact_variant_url | No mappings |
| [vilgain-vitamin-d3-90caps](https://vilgain.cz/vilgain-vitamin-d3) | 90 capsules · 25 µg | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-sleep-support-90caps](https://vilgain.cz/vilgain-sleep-support) | 90 capsules · 3 capsules per serving | 3 capsules 30–60 minutes before sleep | 6 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-vitamin-c-90caps](https://vilgain.cz/vilgain-vitamin-c) | 90 capsules | 1 capsule | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-b-complex-90caps](https://vilgain.cz/vilgain-b-complex) | 90 capsules | 1 capsule daily | 8 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-l-theanine-90caps](https://vilgain.cz/vilgain-l-theanin) | 90 capsules | 1 capsule | 2 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-vitamin-k2-30ml](https://vilgain.cz/vilgain-vitamin-k2) | spray · 30 ml | 0.2 ml (2 pump presses) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-reishi-bio-90caps](https://vilgain.cz/vilgain-reishi-bio) | 90 capsules · 30% polysaccharides | 2 capsules daily | 2 | manufacturer_page_checked | page_selected_variant | No mappings |
| [vilgain-bromelain-papain-90caps](https://vilgain.cz/vilgain-bromelain-papain) | 90 capsules | 1 capsule | 2 | manufacturer_page_checked | page_selected_variant | No mappings |
| [vilgain-cognitive-caps-90caps](https://vilgain.cz/vilgain-cognitive-caps) | 90 capsules · 3 capsules per serving | 3 capsules daily | 9 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-immunity-booster-90caps](https://vilgain.cz/vilgain-immunity-booster) | 90 capsules · 3 capsules per serving | 3 capsules daily | 12 | manufacturer_page_checked | page_selected_variant | Mapped facts only |
| [vilgain-grass-fed-whey-banana-1kg](https://vilgain.cz/vilgain-grass-fed-whey-protein/banan-1-000-g-33421) | banana · 1,000 g | 1 serving (30 g) | 5 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-micellar-casein-unflavoured-1kg](https://vilgain.cz/vilgain-micellar-casein-protein/bez-prichute-1-000-g-46722) | unflavoured · 1,000 g | 1 serving (30 g) | 5 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-grass-fed-whey-isolate-chocolate-1kg](https://vilgain.cz/vilgain-grass-fed-whey-protein-isolate/cokolada-1-000-g-41891) | chocolate · 1,000 g | 1 serving (30 g) | 5 | manufacturer_page_checked | exact_variant_url | Mapped facts only |
| [vilgain-psyllium-bio-400g](https://vilgain.cz/vilgain-psyllium-bio) | 400 g · 98% psyllium | 2.5 g (lower end of the 2.5–5 g range) | 1 | manufacturer_page_checked | page_selected_variant | No mappings |
| [vilgain-cordyceps-90caps](https://vilgain.cz/vilgain-cordyceps) | 90 capsules · 40% polysaccharides | 2 capsules per dose (manufacturer recommends twice daily) | 2 | manufacturer_page_checked | page_selected_variant | No mappings |
| [vilgain-black-maca-90caps](https://vilgain.cz/vilgain-black-maca) | 90 capsules · 25:1 extract | 3 capsules (2 g extract according to the manufacturer's table) | 1 | manufacturer_page_checked | page_selected_variant | Mapped facts only |

## Legacy ingredient review queue

All 57 IDs have bilingual names and remain needs_review. The 114 citation fields contain 110 distinct links. The link counts below describe existing metadata only. Publication contents, relevance, contraindications, efficacy, dosages, safety and interaction claims have not been independently appraised. Legacy confidence labels are uncalibrated. A reviewer must follow [the evidence methodology](evidence-review-methodology.md) and document the date, role, sources, precise substance and population before promotion.

| ID | Name | Czech name | Citation links | Review |
|---:|---|---|---:|---|
| 1 | Creatine Monohydrate | Kreatin Monohydrát | 2 | needs_review |
| 2 | Whey Protein | Syrovátkový Protein | 2 | needs_review |
| 3 | Casein (Micellar) | Kasein (Micelární) | 2 | needs_review |
| 4 | L-Citrulline Malate | L-Citrulin Malát | 2 | needs_review |
| 5 | Beta-Alanine | Beta-Alanin | 2 | needs_review |
| 6 | EAA (Essential AA) | EAA (Esenciální AK) | 2 | needs_review |
| 7 | HMB | HMB | 2 | needs_review |
| 8 | Betaine | Betain | 2 | needs_review |
| 9 | Taurine | Taurin | 2 | needs_review |
| 10 | Electrolytes | Elektrolyty | 2 | needs_review |
| 11 | Arginine A-KG | Arginin A-KG | 2 | needs_review |
| 12 | Maltodextrin / Cluster Dextrin | Maltodextrin / Cluster Dextrin | 2 | needs_review |
| 13 | Caffeine Anhydrous | Kofein Anhydrous | 2 | needs_review |
| 14 | L-Theanine | L-Theanin | 2 | needs_review |
| 15 | L-Tyrosine | L-Tyrosin | 2 | needs_review |
| 16 | Alpha GPC | Alpha GPC | 2 | needs_review |
| 17 | Lion's Mane | Lví hříva (Lion's Mane) | 2 | needs_review |
| 18 | Rhodiola Rosea | Rhodiola Rosea | 2 | needs_review |
| 19 | Yerba Mate | Yerba Maté | 2 | needs_review |
| 20 | MCT Oil (C8) | MCT Olej (C8) | 2 | needs_review |
| 21 | Huperzine A | Huperzine A | 2 | needs_review |
| 22 | Bacopa Monnieri | Bacopa Monnieri | 2 | needs_review |
| 23 | Panax Ginseng | Panax Ginseng (Ženšen) | 2 | needs_review |
| 24 | Magnesium Bisglycinate | Hořčík Bisglycinát | 2 | needs_review |
| 25 | Zinc Bisglycinate | Zinek Bisglycinát | 2 | needs_review |
| 26 | Omega-3 (EPA/DHA) | Omega-3 (EPA/DHA) | 2 | needs_review |
| 27 | Vitamin D3 | Vitamín D3 | 2 | needs_review |
| 28 | Vitamin K2 (MK-7) | Vitamín K2 (MK-7) | 2 | needs_review |
| 29 | Multivitamin | Multivitamín | 2 | needs_review |
| 30 | Ashwagandha (KSM-66) | Ashwagandha (KSM-66) | 2 | needs_review |
| 31 | Vitamin C | Vitamín C | 2 | needs_review |
| 32 | Collagen (Hydrolyzed) | Kolagen (Hydrolyzovaný) | 2 | needs_review |
| 33 | NAC | NAC | 2 | needs_review |
| 34 | Curcumin | Kurkumin | 2 | needs_review |
| 35 | Probiotics | Probiotika | 2 | needs_review |
| 36 | Vitamin B-Complex | Vitamín B-Complex | 2 | needs_review |
| 37 | Boron | Boron (Bór) | 2 | needs_review |
| 38 | Tongkat Ali | Tongkat Ali | 2 | needs_review |
| 39 | Maca Root | Maca Peruánská | 2 | needs_review |
| 40 | Coenzyme Q10 | Koenzym Q10 | 2 | needs_review |
| 49 | Glutamine | Glutamin | 2 | needs_review |
| 50 | Psyllium Husk | Psyllium | 2 | needs_review |
| 41 | Melatonin | Melatonin | 2 | needs_review |
| 42 | Glycine | Glycin | 2 | needs_review |
| 43 | Lemon Balm | Meduňka lékařská | 2 | needs_review |
| 44 | Valerian Root | Valeriána (Kozlík) | 2 | needs_review |
| 45 | GABA | GABA | 2 | needs_review |
| 46 | L-Tryptophan | L-Tryptofan | 2 | needs_review |
| 47 | Apigenin | Apigenin | 2 | needs_review |
| 48 | Tart Cherry | Tart Cherry (Višeň) | 2 | needs_review |
| 51 | Astaxanthin | Astaxanthin | 2 | needs_review |
| 52 | Berberine | Berberin | 2 | needs_review |
| 53 | NMN (Nicotinamide Mononucleotide) | NMN (Nikotinamid Mononukleotid) | 2 | needs_review |
| 54 | Fadogia Agrestis | Fadogia Agrestis | 2 | needs_review |
| 55 | Shilajit | Shilajit | 2 | needs_review |
| 56 | Turkesterone | Turkesteron | 2 | needs_review |
| 57 | Tribulus Terrestris | Tribulus Terrestris | 2 | needs_review |

## Regulatory limits

The supplied Czech annex snapshot contains 20 screening rules with an effective date of 2025-07-01. Tests compare explicit keys, basis and limits. Current law, applicability to particular products, claims, labelling, ingredient restrictions and redistribution rights require qualified review. An absent rule never establishes permission or safety.
