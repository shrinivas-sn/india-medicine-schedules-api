# India Medicine Schedules API

Which Indian drug schedule (H, H1 or X) a medicine is in, the selling rule that follows, and the Gazette notification behind it. Free, keyless, JSON.

- **Portal and API:** https://india-medicine-schedules-api.vercel.app
- **Source:** Drugs Rules, 1945 (CDSCO copy to 31/12/2016) and later Gazette notifications on cdsco.gov.in
- **Not legal or medical advice.** The list is probably complete, not certified. A name that is not listed may still need a prescription.

## Endpoints

| Request | Answer |
|---|---|
| `GET /v1/medicines/{name}` | Schedules in force today, rules, label text, every entry with dates, draft changes |
| `GET /v1/medicines?q=` | Search by part of a name; also `schedule`, `status`, `limit`, `offset` |
| `GET /v1/schedules` | The three schedules in short |
| `GET /v1/schedules/{id}` | Rules, label, notes and entries of H, H1 or X |
| `GET /v1/changes` | Notifications with start dates; also `schedule`, `status` |
| `GET /v1/meta` | Source files with SHA-256, last check, known gaps |
| `GET /health` | Service status |

```bash
curl "https://india-medicine-schedules-api.vercel.app/v1/medicines/alprazolam"
```

## How the data is made

`ingest/schedule-h-pages.txt` holds Schedule H as read from the page images. `ingest/notifications.json` holds each later notification with the sentences that prove it. `npm run ingest` checks all of it against the text of the PDFs in `ingest/source/` (not committed; addresses and SHA-256 are in `data/meta.json`) and writes `data/`. It needs `pdftotext`.

## Run it

```bash
npm ci
npm --prefix frontend ci
npm run verify
npm start
```

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-medicine-schedules-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [33 more on the About page](https://india-medicine-schedules-api.vercel.app/about#more-apis).
<!-- identity:end -->
