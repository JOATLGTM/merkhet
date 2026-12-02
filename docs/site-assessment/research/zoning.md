# Columbus, Ohio — Zoning & Land Use Data Sources (research for Site Assessment tool)

Research date: 2026-12-02. Everything marked **VERIFIED** was actually fetched during this session; anything marked **NOT VERIFIED** is flagged with the reason.

## 0. How I accessed things (affects reproducibility)

- The sandbox's own egress proxy blocked direct `curl` to every Columbus/Municode host (`403 agent proxy: no rule allows this host`). That is a limit of this research environment, **not** of the hosts. Fetches were made through (a) the Firecrawl scrape service (until its credits ran out mid-session) and (b) the WebFetch tool.
- WebFetch (a "Claude-User"-type fetcher) **failed** on: `library.municode.com` (all pages), `api.municode.com`, `library.municode.com/termsofuse.htm`, `columbus.legistar.com/robots.txt`, `gis.columbus.gov/robots.txt`, `portal.columbus.gov/robots.txt`, the 10tv.com and citizenportal.ai news articles. "client_error" = the site refused or the fetch failed; cause not visible.
- Firecrawl **succeeded** on Municode (code text rendered fully, incl. section text) but **not** on Municode HTML tables (cells came back empty — see 3332.21 below).

---

## 1. The zoning code text

### 1a. Municode Library (official online publisher of Columbus City Codes)

| Item | Value |
|---|---|
| URL (Title 33) | https://library.municode.com/oh/columbus/codes/code_of_ordinances?nodeId=TIT33ZOCO |
| URL pattern | `...code_of_ordinances?nodeId=TIT33ZOCO_CH3332REDI_3332.355ACDWUNAD` (chapter/section node IDs; stable) |
| Also contains | Title 34 (2024 Zoning Code / Zone In mixed-use districts), Title 31 (planning & historic preservation, e.g. Ch. 3116), "Pending Amendments", "Recent Changes", per-ordinance pages (e.g. Ord. 2526-2025 at `...ordinances/code_of_ordinances?nodeId=1398124`) |
| Format | JS single-page app (Angular). Plain HTTP fetch returns a shell; content requires JS rendering. Per-section "Download (docx)", "Print", and "Download Publication PDF" buttons exist (PDF "not an official copy"). Internal JSON API at api.municode.com exists but was **not reachable** from here. |
| robots.txt (**VERIFIED**, fetched via Firecrawl) | Cloudflare-managed. `User-agent: * / Content-Signal: search=yes,ai-train=no,use=reference / Allow: /`. Explicit `Disallow: /` for ClaudeBot, anthropic-ai, Claude-Web, GPTBot, CCBot, Google-Extended, Amazonbot, Applebot-Extended, meta-externalagent, cohere-ai, Bytespider, etc. Includes an express EU-DSM Art. 4 rights reservation. |
| Terms (**partly verified**) | CivicPlus "Codification and Supplements (Municode) Terms of Use" (https://www.civicplus.help/docs/codification-and-supplements-municode-terms-of-use) — the MuniPro section forbids users to "systematically download, scrape, or extract" content and to use it to "create, supplement, or enhance any product, service, database, or publication offered to third parties"; requires attribution + link to library.municode.com. `library.municode.com/termsofuse.htm` could not be fetched. Note: the underlying law is public, but Municode's compilation/formatting is their product. |
| Automated access verdict | **Restricted.** AI-agent user agents disallowed by robots; ToS forbids systematic scraping; WebFetch blocked; JS-only. **Recommended**: do not scrape at runtime. Instead (1) obtain the code text through a licensed route (ask the City Clerk / BZS for the official text or a Municode data license), or (2) have a human maintain a versioned, hand-checked rules table that cites section + ordinance number + "current through" date, re-checked against Municode's "Recent Changes" page on a schedule. |
| Human in loop? | Yes — for rules-table maintenance and for change monitoring. |

**Title 33 structure (VERIFIED from Municode TOC):** 3301 Purpose & Scope · 3303 Definitions · 3304 Applicability of Title 33 to the 2024 Zoning Code · 3305 Administration/Enforcement (3305.01 certificate of zoning clearance) · 3307 Board of Zoning Adjustment; Appeals & Variances (3307.09 BZA variances; 3307.10 Council variances) · 3309 Zoning Map & Districts (3309.131 Airport Environs overlay; 3309.135 Limited overlay; 3309.137 Planning overlay; 3309.139 Hellbranch watershed overlay; 3309.14–.148 height & area districts; 3309.16 digital zoning map; 3309.17 boundary interpretation) · 3310 Amendments / rezoning to 2024 Code · 3311 Admin of development standards (registered PUD/CPD plans) · 3312 Off-street parking · 3318 Parkland dedication · 3320 TND · 3321 General site development standards · 3323 East Franklinton · … 3332 Residential districts · 3333 Apartment districts · 3385 Flood plain (referenced from 3332.31) · etc. (TOC beyond 3323 is lazy-loaded and was not captured in full).

### 1b. Chapter 3332 Residential Districts — VERIFIED text (fetched via Firecrawl, current through Ord. 2526-2025 adopted 11-24-2025)

Districts: R (rural), LRR, RRR, RR, SR, R-1, R-2, R-3, R-2F, R-4, MHD (3332.02–3332.039). R-1/R-2/R-3 permit "one single-family dwelling" plus listed institutional uses; R-2F adds two-family; R-4 up to four units.

| Standard | Rule | Section |
|---|---|---|
| Min lot width (front lot line) | 100' LRR/RRR; 80' RR; 60' SR; 50' R-1, R-2, R-3, R-2F, R-4, MHD. Cul-de-sac/curve: 80/64/50/40'. Also measured at building line. | 3332.05 |
| Min lot area | R 5 ac; LRR 1 ac; RRR 20,000 sf; RR 10,000; SR 7,200; R-1 7,200; R-2 5,000; R-3 5,000; MHD 7,200; R-2F 6,000 (SF) / 3,600 per unit 1-story 2-fam / 3,000 per unit 2-story; R-4 5,000 SF, 7,200/6,000 two-family, 2,500 sf/unit interior or 1,500 corner for 3–4 units | 3332.06–3332.15 |
| Min net floor area (living, above grade) | RRR 1,000 sf; RR 850; SR 720; R-1 1,500; R-2 720; MHD 720 | 3332.08–.135, computation 3332.17 |
| Pre-1959 lot exception | detached SF dwelling allowed on lots of record on 1-14-1959 notwithstanding 3332.05–.15 | 3332.16 |
| Lot coverage | dwelling + all buildings/roofed structures ≤ 50% of lot area; lot deemed to extend to centre of adjoining alley (one alley) | 3332.18(B),(C) |
| Lot coverage with ADU | ≤ 65% | 3332.355(B)(5) |
| Fronting | each dwelling must front a public street | 3332.19 |
| Front setback ("building line") | set by 3332.21 table + 3332.22 corner-lot reductions (≤65' wide corner lots: 20% of width, etc.). **3332.21 table NOT captured** — rendered as an expandable HTML table whose cells came back empty. BZA/Council variance records reference it as e.g. "required 25-foot building line" and tie it to the Columbus Multimodal Thoroughfare Plan (2019). Must be read from the official text by a human. | 3332.20–3332.22 |
| Side yards (min) | 7.5' in R/LRR/RRR/RR; 5' in all others; 3' on lots ≤40' wide; detached garage/carport 3' from interior side line | 3332.25(A) (repealed & readopted by Ord. 2526-2025) |
| Side yards (total) | sum ≥ 20% of lot width, capped at 32' (R/LRR/RRR/RR), 16' (others), 6' (lots ≤40') | 3332.25(B) |
| Side-yard obstructions | sills/cornices; bay windows/fireplace features ≤3' (≤1/3 wall length, ≥2' from lot line); eaves ≥2' from interior lot line; RCO 102.10-exempt work except sheds (3321.15) | 3332.28 |
| Rear yard | ≥ 25% of total lot area | 3332.27 |
| Rear-yard obstructions | detached garage per 3332.38, pools, eaves (≥2' from line), equipment | 3332.283 |
| Height | 35-ft height district; no building > 35' | 3332.29 (also 3309.14x) |
| Flood plain | must comply with Ch. 3385 | 3332.31 |
| Parking | per Ch. 3312 (3332.33). 3312.49(C) — per council variance texts (gov search, not Municode): 2 spaces per unit for 1-, 2-, 3-unit dwellings; 1.5 for 4+. **NOT VERIFIED from code text itself.** | 3332.33, 3312.49 |
| Detached garage | ≤45% of rear yard; area ≤ greater of 720 sf or 1/3 min. net floor area; height ≤15' (exceptions in University Impact District / ARC / historic areas with board finding; habitable space above garage ≤25'); garage only with a dwelling | 3332.38 |
| Accessory buildings | permitted as ordinarily appurtenant; sheds per 3321.15 | 3332.35 |

### 1c. ADU — 3332.355 (VERIFIED, Ord. 2526-2025, adopted 11-24-2025)

- Allowed with a principal dwelling in **all Ch. 3332 residential districts**: 1 ADU on a lot with a single-unit dwelling; R-2F: 1 ADU with 1- or 2-unit; R-4: 2 ADUs (max 5 units/lot); multiple-dwelling developments +5% units; 1 ADU on a lot with a nonconforming residential use.
- Attached, internal, or detached; must have living/sleeping/cooking/sanitation and separate ingress/egress.
- Size: ≤ greater of 65% of principal's min. net floor area or 1,000 sf, and never larger than the principal dwelling.
- Height: ≤ principal dwelling height or 25' (conversion exception).
- Exempt from area-district lot width/area (3332.05–.15); lot coverage ≤65%; no additional parking; same parcel as principal.
- Must comply with any **limited overlay** development plan (Ch. 3370) except unit-count/min unit size limits.
- Detached: in rear yard; meet district minimum side yards (garage-conversion may use garage's yards); exempt from fronting (3332.19) and rear yard (3332.27); one ADU ≤45% of rear yard, two ≤55%.
- Short-term rental rules Ch. 598 apply; rental registry "upon its implementation".
- **No owner-occupancy requirement appears in the code text.**
- Director may promulgate rules (3332.355(D)) — rules not located.
- Ord. 2526-2025 title (Legistar API): ADUs allowed in **all residential AND apartment residential (AR) districts** — Ch. 3333 AR text **not fetched**.
- City ADU Handbook (https://www.columbus.gov/files/sharedassets/city/v/1/bzs/document-library/accessory-dwelling-unit-adu-handbook-columbus.pdf, VERIFIED): adds R, AR and MU districts allowed, **not in PC or PUD**; detached ADU ≥10' from principal building unless fire-rated; recommends $200 Preliminary Zoning Review (~1 week). It cites "3332.25.B" for ADU count — apparently a mis-citation (code says 3332.355(B)(2)). The handbook is guidance, not code — the tool should cite the code and flag handbook-only items (e.g. 10' separation, which is likely a building/fire code item) as guidance.

### 1d. Title 34 — "2024 Zoning Code" (Zone In)

- Adopted July 2024 (Ord. 2113-2024 rezoned corridor parcels; passed 7-31-2024; Legistar). Districts (VERIFIED from city "Index of Zoning Districts – Title 34" PDF): UGN-1, UGN-2 (4 stories), UCT (5 + bonus), UCR, UCR-R (12 + bonus), CAC (5 + bonus), RAC (7 + bonus). Uses in Table E.20.100.A.
- Phase 1 + SR-161 update covered ~4.7% of the city (Zone In hub page text via search excerpt). Ord. 1418-2025 (passed 6-12-2025) created an opt-in process for contiguous parcels to move from Title 33 to Title 34; Ord. 1419-2025 = Title 34 clean-up.
- Chapter 3304 of Title 33 states which Title 33 administrative chapters still apply to Title 34 parcels (3304.04 lists chapters that do not apply).
- **Phase 2 status (VERIFIED via Legistar Web API + columbus.gov news 8-20-2026):** proposal covers >70,000 parcels, ~41% of the city (more mixed-use corridors, industrial/warehouse, business & institutional campuses). Res. 0183X-2026 (passed 8-27-2026) declared Council's intent to rezone from Title 33 to Title 34; comment period 8-25 to 10-24-2026; **Public Hearing 4 on the final proposal is scheduled for Dec 9, 2026 (PN0469-2026). Not adopted as of this research date.** The tool must re-check zoning daily/weekly once adopted.
- Whether Phase 2 touches single-family neighbourhoods: not stated in sources fetched. **NOT VERIFIED.**
- Zone In hub (https://zone-in-columbus.hub.arcgis.com/) is an ArcGIS Hub JS app — WebFetch returned only metadata. Use the GIS layer (below) instead; Title 34 classifications are already in the base zoning layer (e.g. `UCR`, ORD_NO 2113-2024).
- Effect of a council "resolution of intent" on pending permits (pending-ordinance doctrine) — **not researched; human gate.**

### 1e. Legistar (City Council legislation — ordinance text, rezonings, limitation texts, council variances)

| Item | Value |
|---|---|
| Web UI | https://columbus.legistar.com/Legislation — HTML; `LegislationDetail.aspx?ID=…&FullText=1` shows text; PDF attachments (exhibits, site plans, limitation text) |
| API | **https://webapi.legistar.com/v1/columbus/** (Granicus Legistar Web API, OData). **VERIFIED working without a token**: `/matters?$filter=MatterFile eq '2355-2026'`, `substringof(...)` filters, `$orderby`, `$top`. Further endpoints (standard Legistar API): `/matters/{id}/versions`, `/matters/{id}/texts/{textId}`, `/matters/{id}/attachments` (not individually tested). |
| Coverage | Post-2003 legislation natively; **pre-2003 is converted data with garbled OCR text** and a scanned PDF attachment (verified on Ord. 0715-95: page says "Legislative files PRIOR to 2003 are a result of a data transfer…", attachment `54243.pdf`). Pre-1986 zoning text is **not online** (records request). |
| robots/ToS | columbus.legistar.com robots.txt could not be fetched. Granicus API terms not checked. |
| Human in loop | Limitation-overlay and CPD/PUD texts are free-text legal conditions (often scanned) → **must be read and transcribed/confirmed by a human**; the tool can surface the link and the ordinance number automatically. |

---

## 2. Official zoning map as data — City of Columbus ArcGIS Server (BEST SOURCE)

All **VERIFIED** (service metadata and live point queries fetched). No token needed; `capabilities: Map,Query,Data`; maxRecordCount 2000; JSON/GeoJSON/PBF; supports `geometry` + `inSR=4326` point/buffer queries; pagination and distinct values. Same services are mirrored at `arc.columbus.gov` and `maps2.columbus.gov`. robots.txt for gis.columbus.gov could not be fetched. Copyright text: "City of Columbus GIS"; user guide says "No warranty is expressed or implied … consult the relevant department before making binding decisions" and that the map address "is not a certified address".

### 2a. `Applications/Zoning/MapServer` ("OneStopShop" — backs the public Columbus Zoning Map web app https://gis.columbus.gov/zoning/)
`https://gis.columbus.gov/arcgis/rest/services/Applications/Zoning/MapServer` (Web Mercator 102100)

| ID | Layer | Key fields | Use in tool |
|---|---|---|---|
| 5 | Parcels (Franklin County Auditor) | PARCELID, SITEADDRESS, CLASSCD, FLOOD | parcel geometry for overlay intersection |
| 20 | Base Zoning (current) | CLASSIFICATION, HEIGHT_DISTRICT, ORD_NO, CASE_NUMBER, EFFECTIVE_DATE, WEB_LINK (Legistar) | **zoning district** |
| 31 | All Base Zoning | + RULEID, MAP_NUMBER, LIMITATION_TEXT | LIMITATION_TEXT is populated for 16,084 features but sampled values are just `NotAvailable.htm` (placeholder) → the actual text lives in Legistar via WEB_LINK |
| 9 | Proposed Base Zoning | CASE_NUMBER, CLASSIFICATION, ZONING_STATUS, ORD_NO, WEB_LINK | **pending rezonings → human gate** |
| 11 / 29 | BZA Variance / All BZA Variances | PARCEL, SITE_ADDR1, CASE_NO, BZA_STATUS, WEB_LINK (→ Accela record) | approved/pending BZA variances (≈2005+) |
| 12 / 30 | Council Variance / All Council Variances | CV_NO, ORD_NO, CV_STATUS, WEB_LINK | council variances |
| 10 / 28 | Graphics variances | — | signage, low relevance |
| 6, 7, 8 | Proposed Graphics/BZA/Council variances | — | pending cases |
| 14 | Historic & Design Review Areas | TYPE, REVIEW_BODY, DISTRICT_NAME, ORDINANCE_NUMBER, MORE_INFORMATION, GUIDELINES, APPLICATION_FORM | **architectural review trigger** |
| 26 / 27 | Historic Districts / Historic Properties (Columbus Register) | — | individually listed properties → HRC |
| 15 | Commercial Overlays | OVRLY_NAME | UCO/CCO/RCO overlays |
| 16 | Planning Overlays | OVERLAY_NAME | University, University/Impact(/FAR1/FAR2), University/NC, University/RC, East Franklinton, Hellbranch, Noe Bixby, I-670 Graphics Control |
| 17 | Area Commissions | AREA_NAME | 21 commissions (Clintonville, University, Near East, Southwest, North Linden, …) |
| 18 | Flood Zones | FLD_ZONE, ZONE_SUBTY, SFHA_TF | FEMA SFHA copy (no date field — use FEMA NFHL as authority) |
| 19 | Airport Noise Levels | AIRPORT_NAME, MIN_DNL | Airport Environs overlay (3309.131) |
| 22 | Special Parking Areas | OVRLY_NAME, TYPE, ORD_NO, URL | parking modifications |
| 21 | Corporate Boundary | CITY_NAME | confirm parcel is in Columbus (township/annexation islands!) |
| 0–4, 24, 25 | centerlines, buildings, ROW, counties, addresses, 2011 contours, streams | — | context |

Layer 14 distinct review bodies (VERIFIED): **German Village Commission**, **Italian Village Commission**, **Victorian Village Commission**, **Historic Resources Commission** (Brewery District, 18th & E. Broad, 21st & E. Broad, Bryden Rd, E. Town St, Hamilton Park, Indianola Forest, Iuka Ravine, Jefferson Ave, New Indianola, North Market, Northwood Park, Old Beechwold, Old Oaks, South High Commercial, + individual listings), **Downtown Commission**, **East Franklinton Review Board**, **University Impact District Review Board** (successor of the University Area Review Board). There is **no separate "Short North" commission layer** — Short North parcels fall in Italian/Victorian Village or commercial overlays.

### 2b. `Schemas/BuildingZoning/MapServer`
`https://gis.columbus.gov/arcgis/rest/services/Schemas/BuildingZoning/MapServer` — layer 4 Base Zoning Districts (same fields as 2a/20), 0 Special Parking Areas, 1 BZA variances, 2 Council variances, 5 Building Permits (B1_ALT_ID, type, status, issued date, SQFT), 20 Proposed Zoning Actions, 22 Site Engineering Permits, 23 Code Enforcement Cases, 24 Building Compliance Cases, 25 Airport Noise Levels.

### 2c. Verified sample queries
- `…/Schemas/BuildingZoning/MapServer/4/query?geometry=-83.0255,40.0415&geometryType=esriGeometryPoint&inSR=4326&distance=30&units=esriSRUnit_Meter&outFields=*&returnGeometry=false&f=json` → `R3`, `H-35`, CASE_NUMBER `ORIG`, ORD_NO `34010` (Clintonville).
- Same at -83.0030,39.9790 → `UCR` (Title 34), ORD 2113-2024, effective 2024-08-28, Legistar link — plus an adjacent `R4` polygon because of the 30 m buffer.
- `…/Applications/Zoning/MapServer/14/query?geometry=-82.9925,39.9480…` → German Village / German Village Commission.
- A bare point without buffer at -82.9930,39.9500 returned **no features** (point likely in street right-of-way — zoning polygons exclude ROW).

**Implementation note:** query with the **parcel polygon** (from layer 5 or the County Auditor) and report *every* intersecting zoning/overlay polygon; never a geocoded point + buffer (risk of wrong district on split-zoned or corner lots). Split-zoned parcels must go to a human.

### 2d. Other map sources
- Open-data catalogue copies (BTAA Geoportal entries for "City of Columbus, Department of Building and Zoning Services", e.g. https://geo.btaa.org/catalog/b1g_RLcuPQKqfyrI "Zoning [Ohio--Columbus] {2020}") — static snapshots, not authoritative.
- Columbus Zoning Map user guide (VERIFIED): https://gis.columbus.gov/zoning/userguide/ZoningInstructionsandDataLayerDescriptions.pdf — says Base Zoning is "the official zoning for a property"; variances "generally from about 2005 onward"; 18 historic districts.

---

## 3. Variances, rezonings, conditions per parcel

| Need | Source | Access | Human? |
|---|---|---|---|
| Is there an approved/pending BZA or Council variance on this parcel? | GIS layers 11/29, 12/30, 6–8 (point/polygon query, VERIFIED) | open REST | Auto-flag; human reads the decision |
| What does the variance allow / conditions? | Accela record via WEB_LINK (`portal.columbus.gov/permits/urlrouting.ashx?...Module=Zoning&capID1=26LAC…`) ; Council variance ordinance text in Legistar | Accela deep link **redirected to the portal welcome page** when fetched (needs a browser session); record search works without an account per portal text | **Yes** |
| Rezoning history, limitation (L-) overlay text, CPD/PUD registered text & site plan | GIS ORD_NO/CASE_NUMBER/WEB_LINK → Legistar (API verified); pre-2003 scanned; pre-1986 by records request (BZSRecords@columbus.gov, 614-645-6082) | API + PDF; scanned for old cases | **Yes** — conditions are free-text legal language |
| BZA meeting results | PDFs on columbus.gov (e.g. …/bza/2025/may-bza-meeting-results.pdf) | PDF | reference |
| Council variance text | City Bulletin PDFs (columbus.gov) + Legistar | PDF/API | reference |
| Permit / zoning case records | Accela Citizen Access: https://portal.columbus.gov/permits/ (also ca.columbus.gov/ca/Welcome.aspx). Modules: Addressing, Building, Code Enforcement, Engineering, Planning, Zoning, ROW, etc. "The search options below do not require an account." Search by record #, parcel # (no dashes), or address; CSV export; attachments (approved plans, COs, violation notices). | ASP.NET WebForms + JS, session-state; no captcha seen; no ToS text on automated access seen (Disclaimer → columbus.gov Privacy Policy). Accela Construct API exists but needs an app registration + agency enablement (not tested). | **Yes** (or headless browser with care) |
| Zoning confirmation letter (official city statement of a parcel's zoning) | https://www.columbus.gov/Business-Development/Building-Zoning-Services/Zoning/Zoning-Confirmation-Letters (from search results; page not fetched) | paid request | **Yes** — the only city-certified answer |

Process facts (VERIFIED, Residential Zoning Clearance page): for 1- and 2-unit dwellings there is no separate zoning submission — zoning reviews the site plan inside the building permit; **Preliminary Zoning-Only Review** is offered for 1-, 2-, 3-unit dwellings and ADUs (form: …/preliminary-zoning-only-review-adu-2026.pdf). Driveway/parking-pad expansion needs zoning clearance on its own.

---

## 4. columbus.gov robots.txt — important

**VERIFIED**: https://www.columbus.gov/robots.txt has a single `User-agent: *` group with hundreds of path disallows ending in a bare **`Disallow: /`** — all crawling of www.columbus.gov is disallowed. This covers BZS pages, the ADU handbook PDF, BZA results PDFs, City Bulletins, Index of Zoning Districts PDFs. Treat columbus.gov documents as **human-retrieved / periodically downloaded by staff**, not crawled by the tool. (robots for gis.columbus.gov, portal.columbus.gov and columbus.legistar.com could not be retrieved; the GIS REST API is a published machine interface.)

---

## 5. Things that cannot be verified from public data → human gates

1. **Front building line (3332.21 table, Thoroughfare Plan street classification, corner lot reductions 3332.22, averaging)** — table text not machine-extracted; depends on street classification. Human confirms.
2. **Limitation overlay / CPD / PUD / L- district conditions** — free text in ordinances (pre-2003 scanned, pre-1986 offline).
3. **Variance conditions** (BZA, Council) — Accela/Legistar documents.
4. **Pending legislation**: Proposed Base Zoning layer hits; Zone In Phase 2 (hearing 12-9-2026, ~41% of city); council resolutions of intent.
5. **Historic / design review** (German Village, Italian Village, Victorian Village, HRC districts, Downtown, East Franklinton, University Impact District) — need Certificate of Appropriateness; design guidelines are discretionary. Garage height >15' allowed only on a board finding (3332.38(G)(1)).
6. **Area commission review** — advisory, not code; process expectations vary.
7. **Private deed restrictions, HOA covenants, recorded easements, plat notes** — county recorder, not city. (LRR district itself is tied to deed restrictions — 3332.07(b).)
8. **Nonconforming status / legally existing conditions** (pre-1959 lot exception 3332.16; 1954 side-yard extension 3332.25(A)(5)) — needs records.
9. **Staff interpretations, director's ADU rules (3332.355(D))**, pre-application meetings, Preliminary Zoning Review outcomes.
10. **Split-zoned parcels, parcels outside corporate limits / in township islands** (check layer 21).
11. **Floodplain determination** — city layer is a copy; FEMA NFHL / LOMAs + Ch. 3385 govern.
12. **Airport Environs overlay** effect on residential use (3309.131; layer 19 gives DNL contour only).
13. **Code currency** — every rule must show "current through Ord. ____" and be re-checked against Municode Recent Changes / Legistar.

## 6. Not done / failed
- Chapter 3312 (parking), 3333 (apartment), 3321 (sheds 3321.15, fences), 3370 (limited overlay), 3385 (flood), Title 34 text, Title 31 Ch. 3116 — not fetched (Firecrawl credits exhausted; WebFetch blocked by Municode).
- 3332.21 table cells empty in scrape.
- Municode terms page, all non-columbus.gov robots.txt files except Municode's, 10tv / citizenportal articles — fetch failed.
- Accela record detail page and Accela Construct API — not reachable/tested.
