# Pastel Sanity Run Dashboard

Files: `index.html`, `style.css`, `script.js`, `sanity-results.json`. Upload **all four files to the root** of a GitHub repository, then enable repository Settings > Pages > Deploy from a branch > main > /(root).

## Data
`sanity-results.json` contains only the eight records visible in the provided screenshot, dated 2026-12-20, on the CC tab. Web and Mobile are shown as Not run yet. No other dates have been fabricated.

To add daily results, append records to the JSON array, preserving the field names and valid JSON commas. All record dates use `YYYY-MM-DD` and the platform should be `CC` (or `Web`/`Mobile` if you later expand the dashboard). The CC dashboard filters by date. A day with no matching records shows No run data available.

The date restriction uses the visitor's local date and permits today plus the preceding 29 days. Note: the date picker limits future dates in browsers that enforce `max`; manual/freeform entry triggers the alert.

## Local testing
Use a local web server, not direct `file://` opening, because JavaScript fetches the JSON file. For example, in VS Code use a local server extension, or run `python -m http.server` in the directory and browse `http://localhost:8000`.

Do not publish confidential QA records on a public GitHub Pages site.
