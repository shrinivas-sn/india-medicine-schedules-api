# Decisions

| Date | Decision | Reason |
|---|---|---|
| 26/12/2026 | Schedule H is typed from the page images into `ingest/schedule-h-pages.txt`; the build checks every word against the PDF text. | `pdftotext -layout` shifts serials on pages 402 and 406. |
| 26/12/2026 | H1 serials and spellings come from G.S.R. 588(E), not the 2016 copy. | The copy has no serials there and misspells four names. |
| 26/12/2026 | Usual spellings and other names are kept apart from the printed name and marked as ours. | The Rules print "Alopurinol", "Tabramycin" and others; a missed match would be a safety problem. |
| 26/12/2026 | 12th change added: G.S.R. 408(E), with 231(E). | Found because G.S.R. 153(E) and 186(E) refer to a Note 4 the 2016 copy does not have. |
| 26/12/2026 | Status (in force, omitted, not yet in force) is worked out from dates on each request. | G.S.R. 607(E) starts in January 2027 without a rebuild. |
| 26/12/2026 | Start dates for "after N days or months" are our count, and the answer says so. | The Gazette does not print the date. |
| 26/12/2026 | A name that is not listed answers 404 `NOT_LISTED` with group entries, close names and a warning. | "Not found" must never read as "no prescription needed": Amoxicillin is only covered by the entry "Antibiotics". |
| 26/12/2026 | The `/v1` cache header was removed from `vercel.json`; the app sets it. | A rule there would also cache errors. |
| 26/12/2026 | Look: one flat main colour (#0e6e7c, darker #0a525d on hover) for the header bar, active nav item, links, main button, table header text and rule, and focus ring. Text #1f2328, muted #57606a, lines #d8dce1, neutral fill #f4f5f7 behind code and results, white page, errors #b3261e. System sans everywhere, monospace only for code. One 64rem width and left edge. Red also marks the pack symbol where rule 97 prints it in red. The layout is shared with the sister portals; only the main colour differs | The owner called the earlier themes AI slop: tinted page, display fonts, eyebrow, big buttons, loose padding |
| 26/12/2026 | The home page is a look-up form, not a numbers strip. | It is the one question people have. |
| 26/12/2026 | Salt and ester words are ignored when matching, and the answer says when the printed form differs. | The Rules list "Cefixime"; pack labels say "Cefixime trihydrate". |
| 26/12/2026 | Every H, H1 and X name was compared with its usual INN, BAN or USAN name; certain ones are in `ingest/spellings.json`, eight uncertain ones are under `unsettled` and say so in the answer. | "Econozole" and others made a listed drug look unlisted. |
| 26/12/2026 | Hydroquinone and steroids (Schedule H, Note 4) and stereoisomers (Schedule X, Note 1) are kept in `data/note_terms.json` with kind `note`. | They are named only in a note and have no serial. |
| 26/12/2026 | Drugs are not assigned to a group entry by us. Every empty answer lists all group entries instead. | No source we opened says which drugs belong to each group. |
| 26/12/2026 | Close names allow 1 changed letter in short names and 2 in names of 8 letters or more, and are called different medicines. | Paracetamol offered Piracetam. |
