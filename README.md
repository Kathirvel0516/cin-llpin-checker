# CIN & LLPIN Checker

A responsive, browser-based format checker for Indian CIN and LLPIN identifiers.

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Paste one identifier per line and select **Check identifiers**.

No build step, package installation, backend, or API key is required.

## Features
- Bulk input (up to 5,000 non-empty lines per check)
- CIN structure decoding: listing marker, industry code, state/UT code, incorporation year, company type, ROC number
- LLPIN format checking (`AAA-1234`, with optional hyphen)
- Specific validation messages
- CSV export
- Responsive desktop and mobile layout
- Client-side processing; input is not sent to a server

## Important limitation
This application performs **format validation only**. It does not query MCA master data. A format-valid identifier is not proof that the company/LLP exists, is active, or that its current official details match the decoded fields. LLPIN itself does not encode state, incorporation year, listing status, or company type. Verify official records using the Ministry of Corporate Affairs portal.

## CIN structure
`[L/U][5 digit industry][2 letter state/UT][4 digit year][3 letter type][6 digit ROC number]`

## LLPIN structure
`AAA-1234` — three letters, separator, four digits. The checker also accepts the same value without the hyphen.

## Deployment
### GitHub Pages
1. Create a public GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the published URL shown in the Pages section.

### Vercel
Import the public GitHub repository into Vercel. Use the default settings; no build command or output directory is required for this static site.

## AI chat evidence
Export the actual, unedited AI conversation(s) used for this project into this `ai-chats/` folder as Markdown. Do not create reconstructed or AI-written chat transcripts. Add genuine share links in your submission notes if requested.
