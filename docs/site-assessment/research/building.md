# Site Assessment Tool: Building Code, Permitting, Site Engineering & Utilities (City of Columbus, OH)

Research date: 2026-12-02. Scope: building code, permitting, site engineering, utilities, environmental. Zoning is out of scope; zoning items appear only where they sit on the building permit path.

## 0. How this was fetched (method and limits)

- Direct `curl` from the sandbox is blocked by the agent proxy (403 "no rule or network setting allows this host") for every target host. All pages were fetched through Firecrawl scrape (until its daily credits ran out partway through) and then through WebFetch/WebSearch.
- **A production tool cannot assume the same path.** Many of these hosts block AI crawlers or all bots in robots.txt (details below). Some text came through a third-party scraper (Firecrawl), which ignores those rules. Treat the robots.txt findings as binding for the product design, not as proof of what is technically reachable.
- WebFetch results are summarized by a small model. Every value marked "quoted" below was quoted by that tool or appears in the raw Firecrawl markdown, which I read directly for the RCO admin chapter and the Columbus residential plan requirements. Before shipping, each rule should be re-verified against the PDF by a human, or by a deterministic text extractor rather than an LLM summary.

---

## 1. Residential Code of Ohio (RCO), OAC 4101:8

| Item | Finding | Source |
|---|---|---|
| Current code | **2019 Residential Code of Ohio**, rules effective **July 1, 2019** (prior effective dates go back to 2006) | https://codes.ohio.gov/ohio-administrative-code/chapter-4101:8-1 |
| ICC basis | Rule 4101:8-1-01 §101.1 says: "The 2018 edition of the 'International Residential Code', first printing, Chapters 2 through 24, 29, and 44 ... is used as the basis of this document as is incorporated fully except as modified in italic herein." | https://codes.ohio.gov/assets/laws/administrative-code/rules/4101/8/4101$8-1-01_eff_7_1_19.pdf |
| Chapters adopted | 4101:8-1 (Admin), -2 to -25, -29, -34 (Electrical), -44 (Referenced Standards) | https://codes.ohio.gov/ohio-administrative-code/4101:8 |
| Scope (§101.2) | Construction, alteration, etc. of every 1-, 2- or 3-family dwelling, appurtenances, and "any accessory structure incidental to that dwelling house" | same PDF |
| Pending update | The Board of Building Standards (BBS) is running a **five-year rule review** of the 2019 RCO. Drafts went out July 1, 2026 and Aug 21, 2026, with a 2nd eNotification on 9/23/26. Comments were due Sept 30, 2026. The 9/23/26 update says the Board "revised the proposed Residential Code of Ohio rules to remove the International Residential Code electrical chapters." The public hearing date is TBD. **The tool must track this and re-verify the effective version.** | https://com.ohio.gov/wps/portal/gov/com/divisions-and-programs/industrial-compliance/boards/board-of-building-standards/building-codes-and-interpretations/proposed-obc-opc-and+rco-rules-amendments |
| Draft PDFs | RCO new & amended (9/23/26): https://dam.assets.ohio.gov/image/upload/com.ohio.gov/DICO/BBS/Rule%20Docs/dico_bbs_RCO-Rules_and_Summary_New_and_Amended_only_updated_092326.pdf ; all rules: https://dam.assets.ohio.gov/image/upload/com.ohio.gov/DICO/BBS/Rule%20Docs/dico_bbs_RCO-Rules_and_Summary_All_rules_-_5yrr_updated_092326.pdf | BBS page above (not opened) |
| BBS hub | Links to the RCO page, RCO amendments, official RCO Interpretations, Energy Code Compliance Resources, BBS memos, RCO Resource Package 2019 | https://com.ohio.gov/divisions-and-programs/industrial-compliance/boards/board-of-building-standards |

### Key RCO administrative rules (verified from the 4101:8-1-01 PDF)
- **§105.1 Approvals required**: owner or agent must apply to a certified residential building department before constructing, enlarging, altering, etc.
- **§105.2 Work exempt (Building)**: one-story detached accessory structures ≤ **200 sq ft**; fences ≤ **6 ft**; retaining walls ≤ **4 ft** (bottom of footing to top of wall) unless surcharged; sidewalks/driveways ≤ 30 in above grade, not over a basement or story below, and not part of an accessible route; finish work; decks ≤ 200 sq ft, ≤ 30 in above grade, not attached, and not serving the required exit door (§311.2); and others. Separate Electrical/Mechanical/Plumbing exemption lists follow.
- **§106.1**: construction documents submitted "in two or more sets."
- **§106.1.1**: documents prepared by a registered design professional need be examined only to the extent needed for non-technical provisions.
- **§106.1.3 Information on construction documents**: (1) index on the first sheet; (2) **site plan**: north arrow, size and location of new construction and all existing structures, all property/interior lot lines with setback and side-yard dimensions, nearest streets, established street grades, "locations, types and sizes of all utility lines," fences, "elevations of all proposed finished grades," drawn per "an accurate boundary line survey." The official may waive or modify this for alterations and repairs. **2.1 Flood hazard areas**: include the current FEMA FHBM/FIRM/FBFM, building elevations on the same datum, plus elevation and dry-floodproofing certificates when required. (3) floor plans incl. basements/attics, door swings, egress, space uses; (4) exterior wall envelope details incl. U-values, R-values, vapor retarders, flashing; (5) sections; (6) structure; (7) fire-resistance ratings and penetrations; (8) MEP system descriptions; (9) accessibility type if non-required features are installed; (10) additional info as required.

### Ohio residential energy code
- **4101:8-11-01 Energy efficiency**, effective July 1, 2019. PDF: https://codes.ohio.gov/assets/laws/administrative-code/rules/4101/8/4101$8-11-01_eff_7_1_19.pdf (via WebFetch, LLM-summarized; about 98% of the text was read)
  - Compliance paths (§1101.2.1): prescriptive (§1101.14–1104); simulated performance (§1105); ERI (§1106, Table 1106.4 max ERI **61 for CZ5**); **OHBA Alternative Energy Code Option (§1112)**; or the IECC.
  - Table 1101.7: **Franklin County = Climate Zone 5A**.
  - Table 1102.1.2 CZ5: fenestration U 0.30, skylight U 0.55, ceiling R-49, wood-frame wall R-20 or 13+5, mass wall 13/17, floor R-30, basement wall 10/13, slab R-10 at 2 ft, crawl wall 10/13.
  - §1102.4.1.2 blower door ≤ **5 ACH50**. §1103.3.4 duct leakage ≤ **4 cfm/100 sq ft** (total, postconstruction). §1102.4.3 fenestration air leakage ≤ 0.3 cfm/sq ft.
- The Columbus "Getting Started: Codes" page lists "2018 International Energy Conservation Code" for 1-3 family. The Columbus 1-2-3 family page lists "Prescriptive method / Home builders association / RESCheck" as accepted ways to show energy compliance.

### Where the official RCO text lives, and whether bots can use it
| Source | Format | Robots/ToS/paywall | Notes |
|---|---|---|---|
| **codes.ohio.gov** (Ohio LSC, official OAC) | HTML index; **rule text is PDF "as filed"** (underlined/italic amendment markup, about 50 pages for Ch. 1) | **robots.txt: `User-agent: * Disallow: /`**, so all automated crawling is disallowed | This is the authoritative legal text. It is free, but automated access is disallowed. Options: human download plus manual ingest, or ask LSC for permission or bulk data. Firecrawl also lists a "firecrawl-gov-index" provider for this domain (not evaluated). |
| **com.ohio.gov** (BBS) | HTML (IBM WebSphere portal; many sections collapse behind "Expand All", JS-dependent) + PDFs on dam.assets.ohio.gov | robots.txt allows everything except search/admin paths | Hosts drafts, interpretations, memos, resource packages. The RCO page and the "Ohio eCodes" page content did not render in scrape (collapsed sections), so their links could not be extracted. |
| **codes.iccsafe.org** (ICC Digital Codes) | JS web app | robots.txt disallows `/pdfs/`, `/lookup`, etc. for all bots and **fully disallows** a long list of AI bots (CCBot, Amazonbot, Bytespider, Diffbot, **FirecrawlAgent**, Devin, etc.). Premium features are paywalled. | ICC sells the "2019 Ohio Residential Code (based on 2018 IRC)": loose-leaf $152, PDF $129 (single user, "Distribution of the PDF is not permitted"), Digital Premium about $8.70/mo. https://shop.iccsafe.org/2019-ohio-residential-code.html . Licensing is required to show IRC text. |
| **up.codes** (linked by Columbus as "Ohio Building Code") | JS web app | robots.txt: `User-agent: * Disallow: /`, with ClaudeBot/GPTBot/anthropic-ai/PerplexityBot explicitly disallowed | Do not use. |

**Implication:** the product can cite RCO **section numbers** and the codes.ohio.gov PDF URL, and can store human-transcribed values. Reproducing large blocks of IRC-derived text likely needs an ICC license. That is a legal/licensing call for a human.

---

## 2. City of Columbus Building & Zoning Services (BZS)

### Adopted codes (Columbus page)
https://www.columbus.gov/Business-Development/Building-Zoning-Services/Contractor-Information/Getting-Started-Commercial-Residential-Codes
- 1-3 family: **2019 RCO**, Columbus Building Code (Title 41, municode), 2023 NEC (NFPA 70), 2018 IECC, 2016 NFPA 72, 2016 NFPA 13/13R/13D, ICC/ANSI A117.1-09.
- 4+ family/commercial: 2024 OBC/OPC/OMC (effective March 1, 2024), etc.
- Note: this page says 2023 NEC for residential, while RCO Ch. 34 is IRC-based. The BBS draft removes the IRC electrical chapters. **Needs human confirmation** of which electrical text a Columbus residential reviewer applies today.

### Residential submission requirements (verified)
**1, 2 and 3 Family Residential Plans** page: https://www.columbus.gov/Business-Development/Get-a-Permit/1-2-and-3-Family-Residential-Plans (HTML). PDF version "Residential Plan Requirements" (marked "BA 4/26"): https://www.columbus.gov/files/sharedassets/city/v/3/bzs/building/residential-plan-requirements.pdf
- 2 sets of plans plus a scope of work. Neat, legible, straight-edge drawings; freehand sketches not accepted.
- Every page shows the project address, the floor being worked on, and the plan type.
- **Plot (site) plan with dimensions to property lines and other structures.**
- Show fire separation walls for 2- and 3-family dwellings, or for walls less than 5 ft from a property line.
- Scaled plans (1/8" = 1') or dimensioned rooms. A floor plan for every floor with work. Every room labeled. New vs. existing differentiated. Structural alterations detailed, with calcs if needed.
- Energy compliance method: Prescriptive / Home builders association / RESCheck.
- Mechanical: furnace, AC, and gas meter locations; ventilation requirements.
- Plumbing: fixture locations; building drain, stack, water service, and distribution sizes; pipe material standards; fixture schedule; clearances; tie-in points (non-new); freeze protection; ejector details.
- Electrical: service load calc (if load is added); receptacles, switches, lights, fans, smoke detectors; panel location.
- Scope of work as a bullet list in 4 categories: Structural / Electrical / Mechanical / Plumbing.
- Certificate of Appropriateness is required in historic districts and commission areas (check https://gis.columbus.gov/zoning/).
- Questions: 614-645-7562, buildingplanreviewinfo@columbus.gov

**Zoning site plan, 1-2-3 unit dwellings** (BZS zoning reviews the site plan submitted with the building permit; there is no separate zoning submission for 1-2 units): https://www.columbus.gov/files/sharedassets/city/v/1/bzs/zoning/site-plan-information-required-for-zoning-clearance-1-2-and-3-units-dwellings-form.pdf (marked "tmt 02/19", possibly 2019)
- Engineer's scale, separate sheet ≤ 11x17. North arrow; lot/subdivision (section/part); **FEMA flood zone, FIRM map number and date (show 100-yr floodplain/floodway)**; property lines; setback lines; side/rear yards; living floor area per unit (C.C. 3303.13); driveway/parking dimensions and surface (C.C. 3312.43); building height (C.C. 3303.08); all structures; adjacent streets/alleys with centerlines; rear yard sq ft and % of lot; fences (height, opacity); historic district/overlay; alteration area; **contact a Residential Plans Examiner (645-7562) to determine whether grade elevations are required.**

**Building Permit Plan Review Adequacy Checklist** ("BA 3/26"): https://www.columbus.gov/files/sharedassets/city/v/4/bzs/building/building-permit-plan-review-adequacy-checklist.pdf
- OBC-oriented: index, code summary, sealed documents per CIC-4 / OBC 106.1.1 & 106.2.1 / OAC 4703-3-01, site plans, signed and sealed MEP plans, an attestation, and "Two (2) complete sets." "Incomplete information will result in the rejection of this submittal." Its applicability to 1-3 family is not stated, so **ask BZS**.

**Columbus RCO Residential Plan Checklist** (legacy, **based on the 2013 RCO / 2011 NEC**, no date): https://www.columbus.gov/files/sharedassets/city/v/1/building-and-zoning/document-library/columbus-rco-residential-plan-checklist-form.pdf
- This is the best public proxy for **what a Columbus residential reviewer actually checks**. Items: design criteria (R301), flood plain (R322), light/vent schedule, hazardous glazing, attached-garage separation (R302.6), bedroom egress (R310), stairs/handrails/guards, smoke/CO alarms, foam plastic, dwelling-unit separation; foundation (**"Without a soils report, we assume soil bearing pressure is 1,500 psf"**), footings, anchors, slab insulation, foundation walls, drainage/dampproofing, crawl vent; framing (joists, beams/headers, columns, walls, fireblocking, **wall bracing R602.10**); veneer/stucco; roof framing, **"Truss data and Truss Layout must be provided at time of plan submission"**, sheathing, attic vent/access; fireplaces; energy; electrical (panel, riser, branch circuits, GFCI, AFCI, receptacles, lighting, service calc, grounding, pools); plumbing fixtures; mechanical (equipment type/size/location, fuel, **load calcs**, duct sizing).
- The section numbers are from the 2013 RCO. They mostly match the 2019 RCO but must be re-mapped by a human.
- A BBS statewide "Plans Examination CheckList – Residential (Fall 2020)" also exists: https://dam.assets.ohio.gov/image/upload/com.ohio.gov/documents/PlansExaminationCheckList-Residential-Fall2020.pdf (found in search, **not fetched**).

**Climatic & geographic design criteria** (CIC-09, "Revised 4/3/2026"; memo originally 7/13/2006): https://www.columbus.gov/files/sharedassets/city/v/4/bzs/cic/construction-industry-communication-09-climatic-geographic-design.pdf
- Ground snow load 20 psf; wind speed **90 mph** (as published; note this differs from the 2018 IRC's 115 mph ultimate design-speed convention, so **flag for human review**); Seismic Design Category B; weathering Severe; **frost depth 32 in**; termite Moderate to Heavy; decay Slight to Moderate; winter design temp 0–10°F; ice barrier underlayment required: Yes; flood hazards: "See Flood Insurance Rate Maps"; air freezing index 1048; mean annual temp 52.6°F.

**Other BZS documents (index):** https://www.columbus.gov/Business-Development/Building-Zoning-Services/Documents-Forms. Relevant PDFs (listed; most not opened):
- Building Permit Application: https://www.columbus.gov/files/sharedassets/city/v/6/bzs/intake/building-permit-application.pdf
- Typical Residential Projects ("BA 3/26", fetched): room additions, garages/carports, decks, kitchen/bath remodels, drywall over 32 sq ft, basement/attic finishes, porches, and pools need a permit plus plan review. Sheds ≥ 200 sq ft need a permit. Fences over 6 ft and retaining walls over 4 ft need sealed plans. Patios need no permit. https://www.columbus.gov/files/sharedassets/city/v/3/bzs/building/typical-residential-projects.pdf
- Detached Garage Information ("BA 4/26", fetched): 2 copies of structural drawings; site plan with footprint, setbacks, height, 20-ft maneuvering area, full alley width; max 720 sq ft or 1/3 of living area; 15 ft height; not in an easement; ≤ 45% of rear yard (3332.38(e)); hard-surface driveway ≥ 10 ft wide. https://www.columbus.gov/files/sharedassets/city/v/4/bzs/zoning/detached-garage-information.pdf
- ADU Handbook (no date; fetched): permanent utility connections required; review checks "Utility connections and service capacity"; an ADU over a garage likely needs fire separation; a detached ADU < 10 ft from the principal building needs fire-rated exterior walls; RCO vs. OBC applicability; average approval about 7 business days. https://www.columbus.gov/files/sharedassets/city/v/1/bzs/zoning/accessory-dwelling-unit-adu-handbook-columbus.pdf
- Submission Standards for electronic review ("BA 3/26", fetched): flattened PDF, landscape, index on sheet 1, north arrow and scale bar, design firm name and **design professional seal on every sheet**, file prefixes (A- full set; K–Z supporting, e.g. P- geotech, Q- structural calcs), clouded revisions plus narrative. Written mainly for OBC but used for all online building permits. https://www.columbus.gov/files/sharedassets/city/v/9/bzs/building/submission-standards-electronic-review-for-building-permits.pdf
- CIC-04 Sealing of construction documents (memo 7/21/2015, rev. 4/3/2026): cites OBC 106.2.1. It does **not** state a residential seal requirement. **Whether 1-3 family plans must be sealed in Columbus needs human confirmation.** (The Submission Standards say seals go on every sheet, but the residential page accepts non-professional plans for homeowner work.)
- CIC-23 Decks and exterior egress; CIC-28 Draftstopping; CIC-30 Window wells; CIC-34 Tile drainage system installation; CIC-14 Dryer exhaust; CIC-42 Site-fabricated showers; CIC-07 Non-stormwater discharge to storm sewers; CIC-18 Above-ground utility boxes; CIC-48 Advanced construction start (listed, not opened).
- Drainage Certificate (fetched; no date or code cite): a notarized builder certification that at CO the lot "does drain in substantial conformity to the master grading plan"; water must not stand > 24 hrs; builder must correct for 1 year. https://www.columbus.gov/files/sharedassets/city/v/5/bzs/inspections/drainage-certificate.pdf
- Declaration/contract for geotechnical engineering services; Water Service Line Inspections; Approved Minor Work Permit list; MEP homeowner affidavit; Owner affidavit.

### Fees
**2026 Combined Development Related Fee Schedule**: https://www.columbus.gov/files/sharedassets/city/v/14/bzs/fee-schedule/2026-combined-development-related-fee-schedule.pdf (authority: C.C. 4103.14, 901.01; non-refundable except per C.C. 4113.17). 1-2-3 family flat fees:
- New construction & additions (6 inspections) **$1,100**
- Alterations / accessory structures (2 inspections) **$385**
- Foundation (2 inspections) $275/$300; MEP (2 inspections) $275; minor work $140; roof/siding/windows/doors $140; deck (3 inspections) $350; above-ground pool $100; in-ground pool $300; fence $300; advanced construction start $125; demolition $275
- Zoning clearance only (1-4 units) $100; preliminary zoning clearance review $200; address creation for 1-2-3 family $150/plat; lot split $400
- No per-sq-ft rate for 1-3 family. A **state BBS assessment is not shown** (the BBS "Residential Department Monthly Assessment Form" refers to 1% assessments, so **ask BZS whether it is added**).
- A fee calculator exists: https://www.columbus.gov/files/sharedassets/city/v/4/bzs/fee-schedule/2026-fee-schedule-calculator-online.xlsx (not opened)

### Process and timing (BZS pages)
- Building Plan Review page: https://www.columbus.gov/Business-Development/Building-Zoning-Services/Building-Plan-Review . 1-3 family residential review takes "approximately one week" and runs in order received. Outcomes are full, conditional, or non-conformance approval, or a correction letter. No response in 6 months means the application is voided. Approval is valid 1 year. Variances go to the Ohio Board of Building Appeals or the Columbus Building Commission. **No pre-application meeting is described.**
- FAQ: https://columbus.gov/Business-Development/Building-Zoning-Services/Frequently-Asked-Questions . The reviewer has 20 business days once assigned. Permits go to owners or City-licensed/registered contractors. Trade permits are pulled separately by registered contractors after the building permit is issued. A curb cut or any paving in the ROW needs a Right of Way Permit. The permit expires 6 months after the last inspection. Inspections: (614) 645-8235 or the portal.
  - **Conflict to flag:** the FAQ says sheds of "120 sq. ft. or less" are exempt and cites "Ohio Building Code 102.10". The RCO §105.2 and Columbus Typical Residential Projects both say 200 sq ft. The tool should show the RCO rule and flag the discrepancy for a human.

### Online portal
- **Accela Citizen Access** at https://portal.columbus.gov/permits/ (footer: "Accela Citizen Access"; `/Permits/Cap/CapHome.aspx`). Per the BZS page, applicants "create an account and log in" to get the Purchase Permit link, then agree to terms, choose a category, and upload PDFs. **Applying requires login and a human (accepting terms). The tool should not automate submission.** Public record search works without login on typical ACA deployments, but this was **not verified** here. ASP.NET WebForms with JS. The robots.txt of portal.columbus.gov was not retrievable (Firecrawl credits ran out).
- Legacy ACA host ca.columbus.gov is also referenced (license report link).
- Open data: an Alexandria provider `opendata-columbus-gov` exposes building-permit search (address/parcel permit history, nightly reload), and BZS GIS has a "Building Permits" layer (BuildingZoning MapServer layer 5) and "Site Engineering Permits" (layer 22). Useful for "prior permits at this address". Not executed.

### columbus.gov robots.txt
- `User-agent: *` with about 1,400 path-specific disallows, mostly drafts and duplicates. Notably disallowed: `/Business-Development/Building-Zoning/Documents-Forms/Design-and-Construction-Documents/*` (and its Document-Library), `/Business-Development/Get-a-Permit/Get-or-Track-a-Building-Permit/Permit-Forms-Applications`, `.../Track-a-Permit-Application`, `.../About-Plan-Reviews-Permits-Inspections`, `/Sitemap`. The pages and `/files/sharedassets/...` PDFs used above are **not disallowed**. There are no AI-specific user-agent blocks. A sitemap is at https://www.columbus.gov/sitemap.xml. Site CMS: Granicus OpenCities (server-rendered HTML).

### Columbus City Code (Municode)
- https://library.municode.com/oh/columbus/codes/code_of_ordinances . **The page is JS-only (WebFetch returned only header metadata).** robots.txt allows `*` crawling with `Content-Signal: search=yes, ai-train=no, use=reference`, but it **fully disallows ClaudeBot, GPTBot, CCBot, Google-Extended**, and others. So the authoritative city code text is effectively **not machine-accessible for an AI agent**. Options: license or API from Municode/CivicPlus, or human transcription with citation.
- Relevant chapters (titles verified via search-result titles only): Title 41 Building Code (4103.14 fees, 4109.09 permits, 4113.xx), **Chapter 1150 Floodplain Management (Title 11, Water, Sewer & Electricity)**, C.C. 1137.01 sewer front footage.

---

## 3. Site engineering (Columbus)

### Stormwater Drainage Manual (SWDM), Dept. of Public Utilities
- Landing page: https://www.columbus.gov/Services/Columbus-Water-Power/Information-for-Customers/Public-Utility-Contractors/Stormwater-Drainage-Manual . **The 2026 edition is used for designs submitted after September 8, 2026.** PDFs: sections https://www.columbus.gov/files/sharedassets/city/v/1/utilities/documents/sewer-publications/2026-sdm/2026_sections_stormwater_drainage_manual.pdf ; Appendices A–H (checklist in C, variance forms E–H).
- **Applies to single- and two-family lots** (Intro Table 1, column "Expansion, construction, or reconstruction of one single-family dwelling or one two-family dwelling on a single parcel"): stream corridor & wetland protection (§1.1–1.3, 1.5); floodplain compensation (§1.4); conveyance (§2); post-construction quantity/quality (§3, conditional); SWP3 / temporary construction controls (§8) **triggered by ≥ 2,000 sq ft land disturbance** (Note 15) or work in/near an SCPZ or riparian setback, or within 50 ft of a stream; Note 5 covers > 2,000 sq ft added impervious. A stormwater report and drawings are generally not required for a single SFD (Notes 12, 14).
- **Stream Corridor Protection Zone (SCPZ)**: keep new structures out; buildings, pools, fences, and parking are prohibited (Table 1-1); conservation easement to the City; width per §1.3.1. Page: https://www.columbus.gov/Services/Columbus-Water-Power/Information-for-Customers/Water-Power-Contractors/Stormwater-Drainage-Manual/Stream-Corridor-Protection-Zones (not opened).
- Variances: Type A/I/II/III (Appendices E–H); public variance request page.
- Caveat: the PDF is about 120k characters and only the first 100k were read. Re-read §1.3.4–1.3.6 and §3.2.
- BZS "CC requirements for storm sewer / sanitary sewer" PDFs (listed on the BZS Documents page) apply to public improvement (CC) plans.

### Right-of-way: driveway approaches, curb cuts, sidewalks (Dept. of Public Service)
- https://www.columbus.gov/Business-Development/Get-a-Permit/Get-a-Right-of-Way-Permit
- **905 New or Replacement Sidewalk & Driveway Approach Construction Permit**: required to install, remove, or repair a public sidewalk, a driveway approach, or curbing. Rules: https://www.columbus.gov/files/sharedassets/city/v/1/public-service/right-of-way-permit/905-rules-and-regulations.pdf ; inspection reqs: https://www.columbus.gov/files/sharedassets/city/v/1/public-service/right-of-way-permit/905-inspection-requirements.pdf ; how-to: .../how-to-apply-for-a-905-construction-permit-new-or-replacement.pdf . "Application & Plan Submission Requirements: Coming Soon."
- **903 ROW Excavation Permit**: for excavating pavement, sidewalk, or grass strip (e.g., utility taps). https://www.columbus.gov/files/sharedassets/city/v/1/public-service/right-of-way-permit/903-rules-and-regulations.pdf
- Applied for through the same Accela portal (login). Contact: ROW Permit Office (614) 645-7497.
- Zoning driveway rules: https://www.columbus.gov/Business-Development/Building-Zoning-Services/Zoning/Driveways (zoning researcher).
- Standards: City of Columbus Construction & Material Specifications (CMSC, July 2025): https://www.columbus.gov/files/sharedassets/city/v/2/public-service/design-and-construction/cmsc/2025/cmsc-online-version-july-2025.pdf (not opened). There is also a 2025 ADA rules PDF for curb ramps.
- **Not verified:** whether a sidewalk is *required* to be built with a new SFD where none exists. The 905 rules PDF was not opened, so a **human or follow-up fetch is needed**.
- GIS: "Overhead Utility Restriction Districts" (PublicService MapServer layer 14) may require underground service; check the code basis.

### Street trees
- Columbus Recreation & Parks, Urban Forestry. A public tree code update took effect **Aug 1, 2024** (WOSU, 10/1/2024): a forestry permit (no fee) is required to prune, plant, or remove public (street, ROW) trees, and "anything that would impact a public tree requires a permit." Code chapter not identified.
- Tree Technical Manual (May 2024): https://columbusrecparks.com/wp-content/uploads/2024/05/ColumbusTreeTechnicalManual-May2024.pdf ; Tree Mitigation Guidelines 7/29/2026: https://columbusrecparks.com/wp-content/uploads/2026/07/7.29.2026-Tree-Mitigation-Guidelines.pdf ; permit form on **Smartsheet** (https://app.smartsheet.com/b/form/...), so a human submits. (Search results only, **not fetched**.)

### Grading / erosion control
- Individual lot: the RCO §106.1.3 site plan requires proposed finished grade elevations. Columbus asks applicants to contact a plans examiner to see whether grade elevations are needed. In subdivisions, the Drainage Certificate ties the lot to the master grading plan.
- SWDM §8 temporary construction controls apply at ≥ 2,000 sq ft disturbance.
- Ohio EPA Construction Stormwater General Permit **OHC000006** (effective 4/23/2023, expires 4/22/2028): https://dam.assets.ohio.gov/image/upload/epa.ohio.gov/Portals/35/permits/OHC000006.pdf . Covers ≥ 1 acre disturbance, **or < 1 acre if part of a larger common plan of development**. Buyers of individual lots in a permitted subdivision must file an **Individual Lot NOI** (no fee) at least 7 days before taking responsibility (Part I.F.1.b); lots must be stabilized before transfer.

---

## 4. Utilities

### Sanitary sewer (Division of Water Reclamation / Sewerage & Drainage)
- https://www.columbus.gov/Services/Columbus-Water-Power/About-Columbus-Water-Power/Obtaining-Service/Obtaining-Sanitary-Sewer-Service
- **Eligibility must be confirmed by phone**: Sewer Permit Desk 614-645-7490, 111 N. Front St. Sewer permit fee $85. Front footage charge **$45/linear ft** (C.C. 1137.01). System capacity charge by tap size: **3/4" $3,892**, 1" $6,116, 1½" $13,344, 2" $27,801. Paid in person or through the online payment portal.
- Sewer connection charges page: https://www.columbus.gov/Services/Public-Utilities/Information-for-Customers/Public-Utility-Contractors/Sewer-Connection-Charges (not opened).

### Water (Division of Water)
- https://www.columbus.gov/Services/Columbus-Water-Power/Information-for-Customers/Public-Utility-Contractors/Water-Connection-Charges . The charges PDF is **effective 4/1/26** (amounts not extracted; the PDF link was not opened). Apply with a Water Service Connection Permit Application plus a **Cross Connection Questionnaire**. Eligibility: Sales/permit office 614-645-7330, 111 N. Front St.
- Water Service Plan Design Manual (June 2023): https://www.columbus.gov/files/sharedassets/city/v/1/services/public-utilities/water-service-plan-design-manual-june2023web.pdf (not opened). BZS "Water Service Line Inspections" PDF.
- **Availability/capacity:** **no public online lookup found.** Columbus public GIS (CSIR_Public, Schemas/*) has **no water main or sewer layers**. Infrastructure records go through the DPU Public Records request: https://www.columbus.gov/Services/Columbus-Water-Power/About-Columbus-Water-Power/Utilities-Public-Records-Policy-and-Requests . **A human (phone call or records request) is needed** to confirm tap availability, main size/location, and whether the parcel is in a front-footage assessment area. Suburban areas served by Columbus water under contract have different fee schedules (e.g., Dublin's 2026 "Columbus Updated" schedule).
- ADU: the handbook notes reviewers check "utility connections and service capacity". Separate taps/meters are not addressed, so **ask DPU**.

### Ohio 811 (OUPS), call before you dig
- https://ohio811.org/Homeowners/ (oups.org redirects there): notify **at least 2 working days** (excluding weekends, holidays, and the day of notice) and **no more than 16 calendar days** before digging. Call 811 / 800-362-2764 (Mon–Fri 6am–6pm; emergencies 24/7), or use e-dig (homeowners) / i-dig (professionals). Statute: ORC 3781.25–3781.38 (3781.28 is the excavator duty; current version effective 6-9-2026 per a codes.ohio.gov PDF filename). Static rule for display. **The ticket itself must be filed by the excavator (human).**

---

## 5. Environmental

### FEMA flood (NFHL)
- Public ArcGIS services (https://hazards.fema.gov/femaportal/resources/flood_map_svc.htm):
  - REST: https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer . **Layer 28 = Flood Hazard Zones** (fields include FLD_ZONE, ZONE_SUBTY, STATIC_BFE). FIRM panels and LOMRs are also layers.
  - WMS: https://hazards.fema.gov/arcgis/rest/services/public/NFHLWMS/MapServer/WMSServer ; WFS limited to 1,000 features.
  - Terms: preliminary/pending data is for "review and guidance purposes only." Effective data is public. TLS 1.2 required. No login.
  - FIRM panel number and effective date (required on the Columbus zoning site plan) come from the FIRM Panels layer. Point query by lat/lon is suitable for an API.
- Columbus GIS also publishes "Flood Zones" (CSIR_Public layer 22): https://maps2.columbus.gov/arcgis/rest/services/Applications/CSIR_Public/MapServer (Map/Query/Data; JSON/geoJSON/PBF; 2,000-record max; copyright "City of Columbus GIS"; no stated use restrictions).
- **Columbus floodplain regulation: C.C. Chapter 1150 Floodplain Management** (municode; text not retrievable, JS-only and AI-bot-blocked). The local floodplain contact (ODNR list) is the "Floodplain Development Manager", DPU, 1250 Fairwood Ave., (614) 645-5642: https://dam.assets.ohio.gov/image/upload/ohiodnr.gov/documents/water/floodplains/Floodplain_Administrators_List.pdf . Freeboard and floodplain development permit specifics are **unverified and need a human**.
- RCO §106.1.3 item 2.1 and the RCO checklist item R322 apply when the site is in an SFHA. SWDM §1.4 floodplain compensation applies to SFD lots.
- The Ohio model floodplain regs are ODNR guidance; OAC 1501:22-1 covers state floodplain criteria (search results only).

### Wetlands, streams, soils (not fetched this session; mark as unverified)
- SWDM §1.5 wetland protection applies to SFD lots (from Table 1). Stream/SCPZ rules are covered above.
- USFWS National Wetlands Inventory (public map service) and NRCS Web Soil Survey / SSURGO (soil data) are the standard public sources. **Not fetched or verified here.** They are informational only, not regulatory delineations, so a wetland delineation or geotech report needs a human professional.
- Soil bearing: Columbus checklist default is **1,500 psf without a soils report** (verified, 2013-era checklist).
- Ohio EPA: Construction stormwater GP (above). Other Ohio EPA programs (401/isolated wetland permits) were not researched.

---

## 6. Needs a human, or cannot be verified from public data

1. **The legal code text itself**: codes.ohio.gov disallows all bots. ICC and UpCodes block AI bots, and ICC text is copyrighted and sold. Municode (Columbus City Code incl. Title 41 and Ch. 1150) is JS-only and blocks ClaudeBot/GPTBot. A human must decide on licensing and transcribe or validate the rules.
2. **RCO update timing**: the 5-year review is in progress (drafts dated 9/23/26). A human must watch for the BBS adoption and effective date and re-verify every rule.
3. **Electrical code edition for 1-3 family** (Columbus says 2023 NEC; RCO Ch. 34 is IRC-based): confirm with BZS.
4. **Seal requirements for 1-3 family plans** in Columbus (Submission Standards vs. residential page): confirm with BZS.
5. **Wind speed** in CIC-09 (90 mph) vs. 2018 IRC conventions: confirm with BZS.
6. **Shed exemption conflict** (FAQ 120 sq ft vs. RCO and Columbus PDF 200 sq ft).
7. **Water/sewer availability, main size, capacity, assessments**: phone or public records request only.
8. **Whether grade elevations / a grading plan are needed** for a given lot: per the city form, "Contact a Residential Building Plans Examiner (645-7562)".
9. **Sidewalk construction requirement** for new SFDs (905 rules not read).
10. **Code interpretations, conditional approvals, variances** (Ohio BBA / Columbus Building Commission), and **pre-application meetings** (none published for residential).
11. **Floodplain Ch. 1150 details** (freeboard, permit) and floodplain development permit procedure.
12. **Portal submission**: Accela requires an account, login, and terms acceptance. Payment and submission are human actions.
13. **Wetland delineation, geotech, survey**: professional services. The RCO site plan must be drawn per "an accurate boundary line survey."
14. **Common rejection comments**: no current city-published "common plan review comments" list was found. The best proxies are the legacy Columbus RCO checklist (2013-era), the Adequacy Checklist, the residential plan requirements, and the ADU handbook's "Permit Application Insights" (e.g., "Inadequate sewer, water, or electrical capacity"). A human should obtain recent correction letters from the firm's own past submissions.

## 7. Fetch log

**Fetched successfully:** codes.ohio.gov robots.txt, Ch. 4101:8 index, Ch. 4101:8-1 page, 4101:8-1-01 PDF (40/50 pages), Ch. 4101:8-11 page, 4101:8-11-01 PDF (about 98%); codes.iccsafe.org robots.txt; up.codes robots.txt; library.municode.com robots.txt; com.ohio.gov robots.txt, BBS hub, proposed RCO amendments page, RCO page and eCodes page (main content collapsed and not rendered); columbus.gov robots.txt, 1-2-3 Family Residential Plans, Getting Started Codes, Residential Zoning Clearance, Documents & Forms (links), Building Plan Review, BZS FAQ, residential plan requirements PDF, adequacy checklist PDF, typical residential projects PDF, zoning site plan PDF, 2026 fee schedule PDF, submission standards PDF, CIC-09, CIC-04, drainage certificate, detached garage PDF, ADU handbook, legacy RCO checklist; SWDM landing page and 2026 sections PDF (about 84%); ROW permit page; sanitary sewer service page; water connection charges page; Interactive Maps page; CSIR_Public, Schemas, BuildingZoning, PublicService, Development MapServers; portal.columbus.gov/permits (landing); FEMA NFHL services page; ODNR floodplain administrator list; ohio811.org homeowners page; Ohio EPA OHC000006 PDF (about 84%); ICC shop RCO product page; WOSU street tree article.

**Tried and failed / not obtained:** direct curl to all hosts (sandbox proxy 403); Municode Ch. 1150 (JS-only, no content); BBS RCO and eCodes page bodies (collapsed portal sections); portal.columbus.gov robots.txt (Firecrawl credits ran out); 4101:8-11 chapter page via Firecrawl (credits) but obtained via WebFetch.

**Found but not opened:** RCO draft PDFs, 905/903 rules PDFs, water connection charges PDF, water service design manual, BBS residential plans exam checklist, Tree Technical Manual, CMSC, SWDM appendices, BZS building permit application, fee calculator xlsx, NWI, Web Soil Survey.
