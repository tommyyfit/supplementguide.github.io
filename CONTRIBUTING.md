# Contributing

Thank you for helping improve Supplement Guide.

## Development setup

- Node.js 20 or later.
- Run npm run check for syntax and project-data validation.
- Run npm test for regression tests.
- Run npm run verify before submitting a pull request.

## Product data contributions

- Prefer an exact manufacturer product URL or an exact package label.
- Record source ID, publisher, HTTPS URL, access date and the fields supported by the source.
- Identify the exact flavour, strength, pack size and serving.
- Do not infer a variant from a family page.
- Separate manufacturer facts from product contributions and scientific references.
- Use source_conflict, ambiguous_variant, family_page_only or source_unavailable when evidence is incomplete.
- Never put a conflicted product amount into verified totals.
- Distinguish compound mass from elemental amount and food nutrition from supplement-active amount.
- Do not add a legal or health claim without the exact primary source and conditions.

## Brand and copyright

Do not add manufacturer logos, product photography, label artwork or copied marketing text without permission or a suitable licence. Use names only to identify products, link to official pages and state that no affiliation or endorsement is implied.

## Pull requests

- Keep changes focused and explain the user-visible effect.
- Preserve existing local data and old backup compatibility.
- Include regression tests for changed calculations or data rules.
- Do not claim browser, accessibility or legal verification unless it was actually performed.
- Do not include private health information in issues or pull requests.