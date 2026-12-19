# Privacy and data handling

## Current application model

Supplement Guide is a static browser application. It does not require an account or send a stack to an application backend. Ingredient and product selections are stored in the user's browser local storage.

The application does not collect weight or sex. These fields were removed because the current calculations do not use them. The migration ignores those fields in old local state, saved profiles, JSON backups and share links, then removes legacy storage keys after the new state has been persisted successfully.

## Sharing

A new share link contains selected legacy ingredient IDs and selected product IDs with serving multipliers. It does not contain weight, sex, name, email or account identifier. When a shared stack is loaded, the stack query parameter is removed from the visible browser URL after it is applied.

A shared stack can still reveal supplement interests or health context. Treat it as potentially sensitive information and share it deliberately.

## Export and backup

JSON, TXT and PDF exports do not include demographic fields. JSON import continues to accept older backup files but ignores legacy weight and sex fields.

## Third-party requests

The page uses third-party hosted resources for typography and PDF generation. Loading those resources can disclose ordinary connection metadata such as IP address and browser request details to the respective providers. Recheck the exact resource versions and privacy notices before release.

## User controls

- Clear browser site data to remove locally stored application state.
- Export a backup before clearing data if the stack should be retained.
- Do not put personal medical details into shared links, public issues or pull requests.

## Wording

Do not describe browser-local storage as fully anonymous. It is data-minimised and not account-linked by this application, but a user's stack may still be personal or sensitive.