# Privacy and data handling

## Current application model

Supplement Guide is a static browser application. It does not require an account or send a stack to an application backend. Ingredient and product selections are stored in the user's browser local storage.

The application does not collect weight or sex. These fields were removed because the current calculations do not use them. The migration ignores those fields in old local state, saved profiles, JSON backups and share links, then removes legacy storage keys after the new state has been persisted successfully.

## Sharing

A new share link contains selected legacy ingredient IDs and selected product IDs with serving multipliers. It does not contain weight, sex, name, email or account identifier. Version 5 places this payload in the URL fragment so the initial HTTP request omits it. Legacy query links are still readable and can appear in the hosting provider's request logs. The app removes a successfully parsed payload from the current history entry before asking about replacement. Other copies of the URL can persist in browser history, clipboard managers, chat and link previews.

A shared stack can still reveal supplement interests or health context. Treat it as potentially sensitive information and share it deliberately.

## Export and backup

JSON, TXT and PDF exports do not include demographic fields. JSON import continues to accept older backup files but ignores legacy weight and sex fields.

## Third-party requests

The shell uses local assets and system fonts. PDF output uses the browser print dialog. Following a manufacturer or study link opens an external site under its own privacy policy. The main page sets a no-referrer policy. The service worker caches public shell assets only. It never writes shared URLs or exported files to the shell cache.

## User controls

- Clear browser site data to remove locally stored application state.
- Export a backup before clearing data if the stack should be retained.
- Do not put personal medical details into shared links, public issues or pull requests.

## Wording

Do not describe browser-local storage as fully anonymous. It is data-minimised and not account-linked by this application, but a user's stack may still be personal or sensitive.