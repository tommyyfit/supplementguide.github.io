# Security policy

## Supported versions

Security fixes are applied to the active development branch and then considered for the current release.

## Reporting a vulnerability

Do not publish exploitable vulnerabilities in a public issue. If GitHub private vulnerability reporting is enabled for this repository, use it. Otherwise contact the repository owner privately through GitHub before sharing technical details publicly.

## Privacy and data handling

The application is a static browser application. Ingredient and product selections are stored locally in the browser unless the user deliberately exports or shares them. New share links contain only selected ingredient IDs and product IDs/serving counts; weight and sex are not collected or shared. Stack choices may still reveal personal interests or health context, so treat a shared link as potentially sensitive. Do not add analytics, remote health-data storage or third-party tracking without a separate privacy review.

The current page loads Inter through Google Fonts and html2pdf.js from cdnjs. These are third-party network requests. Do not submit passwords, account tokens, personal medical records or other sensitive information in issues, pull requests or test fixtures.