# Progress

Newest at the bottom. One entry per finished step: what is done, the command and its real output, the exact next step.

## 26/12/2026 21:40 — sources read
- Schedule H read from page images 401-407 into `ingest/schedule-h-pages.txt`; every word found in the PDF's own text (536 serials; 27 + 1 + 1 omitted).
- All 11 notifications opened and confirmed. **A 12th was missing from the research:** G.S.R. 408(E), 26/04/2018, adds Note 4 (steroids for topical use are in Schedule H) and replaces the label wording in rule 97; G.S.R. 231(E), 20/03/2019, made it mandatory after 31/03/2019. Both downloaded from cdsco.gov.in.
- G.S.R. 588(E) of 2013 (creates H1) downloaded; its 26 omissions equal the 26 named footnote-2 rows in the 2016 copy.
- Next: `ingest/build-data.mjs`, then `test/data.test.js`.

## 26/12/2026 21:41 — step 1, data
- Own sweep of the CDSCO Gazette list from January 2017: 363 rows, 354 with searchable text, searched for Schedule H, H1, X, rules 65 and 97, steroid. No further final change found.
- `node ingest/build-data.mjs` → `{"entries":622,"named_entries":617,"schedule_h_serials":552,"schedule_h1_serials":52,"schedule_x_names":16,"notifications":15}`
- `node --test test/*.test.js` → 8 pass, 0 fail.
- Next: `backend/src/service.js`, `app.js`, `backend/test/api.test.js`.

## 26/12/2026 21:47 — step 2, API
- Routes: `/v1/medicines?q=`, `/v1/medicines/{name}`, `/v1/schedules`, `/v1/schedules/{id}`, `/v1/changes`, `/v1/meta`.
- `npm test` → 19 pass, 0 fail (every named entry is looked up by its printed name and usual spelling).
- Next: portal files, guides, `api.json`.

## 26/12/2026 21:52 — step 3, portal
- All pages, three guides, `api.json`, `about.json`, share image. `manifest.js validate` → `valid`, exit 0.
- Every guide sample, docs example and API route in `api.json` was requested from the local API: all 200.
- Next: the checks table, then prove three records.
