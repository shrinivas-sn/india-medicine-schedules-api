# India Medicine Schedules API (H, H1, X)

Researched 26/12/2026. Facts below were gathered by a scout; the builder re-checks each against the notification.

**Base text:** CDSCO copy of the Drugs Rules 1945 as amended to 31/12/2016. No newer official consolidation found.

**Changes after 31/12/2016.** URL = `https://cdsco.gov.in/opencms/opencms/system/modules/CDSCO.WEB/elements/download_file_division.jsp?num_id=<ID>` (returns an iframe pointing to the PDF).

| G.S.R., date | ID | Change |
|---|---|---|
| 303(E), 30/03/2017 | OTg2 | H +537 Etizolam |
| 277(E), 23/03/2018 | OTQ5 | H +538 to 551: Alclometasone, Beclomethasone, Betamethasone, Desonide, Desoximetasone, Dexamethasone, Diflorasone diacetate, Fluocinonide, Fluocinolone acetonide, Halobetasol propionate, Halometasone, Methylprednisone, Prednicarbate, Triamcinolone acetonide |
| 794-795(E), 21/08/2018 | MTkyNQ== | Oxytocin: H 382 omitted, H1 +47 (check later court orders on 794) |
| 153(E), 26/02/2019 | NDExOA== | H note 5: 538–551 voluntary to 31/03/2019 |
| 186(E), 06/03/2019 | NDE0NQ== | H note: "or Hydroquinone" |
| 258(E), 07/04/2021 | NzE0MA== | H1 +48 Tapentadol |
| 357(E), 18/05/2022 | ODQ1OA== | H +552 Acitretin |
| 95(E), 05/02/2024 | MTA5MDQ= | H1 +49 Oseltamivir, 50 Zanamivir |
| 135(E), 16/02/2026 | MTM4Nzc= | H footnote 6: Schedule K serial 15 class excluded |
| 377(E), 13/05/2026 | MTQyMDU= | H1 +51 Pregabalin, in force 180 days after publication |
| 607(E), 08/07/2026 | MTQ0NTc= | H1 +52 oral formulations over 12% alcohol in packs over 30 ml, in force 6 months after publication: not yet in force on 26/12/2026 |

- Schedule X: no change found. 745(E) of 2026 (four more H1 drugs) is a draft only. 219(E) of 2020 applies H1 sale conditions to hydroxychloroquine without listing it; still in force or not: not checked.
- **Completeness: probably complete, not certified.** 229 CDSCO gazette rows from 2017 swept, 224 read. The API must say this and give the check date.

**Counts in the 2016 copy:** H serials 1–536 including omitted ones (live count not established); H1 46; X 16 live names and 2 `[***]`.

**Parser traps:** omitted drugs still print as names with a tiny footnote digit (PDF p.401, "15. ²[Alprazolam", omitted by 588(E)); two columns (238 lines carry two serials); footnote digits and brackets fuse with names; class notes on salts, preparations and topical use widen or narrow entries. Read Schedule H from page images.

**Demand:** manasXP/openhealth-docs#434, medbrains/medbrains#5425, tesserix/helivanta#271. **Rivals:** no hosted keyless API found.
