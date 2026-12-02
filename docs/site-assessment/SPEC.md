<!-- Markdown copy of site-assessment-spec.html for agents and quick reading. Keep both in sync; the HTML renders the PDF. -->

Merkhet · Developer specification

# Site Assessment

Type in an address and get every rule that applies to building there. Each rule has a verified source, and the tool shows a 3D view of the site with the proposed building. The goal is a permit submission that the City of Columbus approves with no back-and-forth.

|                    |                                                                                                                                                         |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|
| Version            | 1.0 draft, December 2, 2026                                                                                                                             |
| Pilot jurisdiction | City of Columbus, Ohio (Franklin County)                                                                                                                |
| Users              | Merkhet admins only                                                                                                                                     |
| Building types     | Single-family home, ADU, addition or remodel, detached garage or accessory building                                                                     |
| Shape              | A self-contained module inside the Merkhet monolith, built so it can be lifted out as its own service and sold to other firms                           |
| Tech               | Deliberately unspecified. This document says what to build and the boundaries to keep, not which libraries to use.                                      |
| Companion files    | `research/zoning.md`, `research/building.md`, `research/parcel-3d.md`. These are the raw source notes behind sections 7 to 9, with URLs and fetch logs. |

## 1. Why this exists

Before Merkhet draws a house, someone has to answer one question: **what can we build on this lot, and what will the city ask for?** The answer is spread across the zoning map, the zoning code, the state building code, flood maps, utility rules, historic commissions, and the county parcel record. Today that research is done by hand for every job. When something is missed, the city sends a correction letter and the permit slips by a week or more.

Site Assessment turns that research into a search. An admin enters an address and what they plan to build. The tool returns a checklist of every rule that applies. Each rule shows its value, where it came from, and when it was last checked. Anything the tool cannot verify is listed as a task for a person, with the place to find the answer.

### What success looks like

- A residential permit for a Columbus lot gets approved without a correction letter caused by a missed zoning or site rule.
- Site research for a typical lot takes minutes instead of hours.
- Every value in an assessment can be traced to a source a plans examiner would accept.
- Two admins searching the same address with the same inputs get the same answer.

### What it is not

- It is not part of the project workflow. It is a separate tab with its own search, and it blocks or moves nothing on the board.
- It is not visible to clients and does not appear in client emails.
- It does not submit permits. The city's portal requires a logged-in person who accepts its terms.
- It is not a design tool. The 3D building is a simple massing to check fit, not a model of the house.

## 2. The one rule: verified or flagged, never guessed

**No interpreted or AI-generated conclusions are ever shown as fact.** A wrong setback that looks authoritative is worse than a blank, because it ends up in a permit set. Every line in an assessment has exactly one of the statuses below. There is no "probably" status.

| Status                  | Meaning                                                                                                                                                                                                                                          | Example                                                                                                                          |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| **[VERIFIED]**    | Read directly from an official record or data service, or from a rule in the rule library that a person has checked against the code text. It shows the citation and the date the source was current.                                            | Zoning district R-3 (city zoning map, layer 20, queried today). Max height 35 ft (C.C. 3332.29, current through Ord. 2526-2025). |
| **[COMPUTED]**    | Plain arithmetic on verified inputs, using a formula that is itself a verified rule. The formula and its inputs are shown so anyone can redo it. No judgment is involved.                                                                        | Required rear yard 1,250 sf = 25% × lot area 5,000 sf (C.C. 3332.27; lot area from the parcel polygon).                          |
| **[NEEDS CHECK]** | The rule applies or might apply, but its value can't be verified automatically. It shows what to check, where, and who answers. A person resolves it and records the answer with their name and source, and only then does it count as verified. | Front building line: read the 3332.21 table for this street's classification. Easements: pull the plat from the County Recorder. |
| **[NOT ALLOWED]** | A verified rule says the proposal fails. The tool shows the rule, the proposed value, and the limit, and notes that a variance is the only path.                                                                                                 | Detached garage 900 sf \> 720 sf limit (C.C. 3332.38).                                                                           |

### Where AI is allowed, and where it isn't

- **Allowed, behind a person:** an AI may help an admin *draft* a rule from code text in the rule library editor. The draft stays invisible to assessments until a person checks it word for word against the source and approves it (section 6).
- **Allowed, as a pointer:** an AI may help find which document to read. It may never supply the answer itself.
- **Not allowed:** AI-generated values, summaries presented as rules, inferred building heights, or any "likely" conclusion in an assessment.

When the tool doesn't know something, it says so and turns it into a NEEDS CHECK item. Silence is a bug: a rule that applies but isn't shown is the failure this product exists to prevent.

## 3. Who uses it and how

**Users:** Merkhet admins (the existing `admin` and `developer` roles). Staff without admin rights don't see the tab. In the future standalone product, each customer firm has its own admins.

### The main flow

1.  **Search.** The admin opens *Site Assessment* and types an address or Franklin County parcel ID into a single search bar. The tool shows matching parcels, and the admin picks one.
2.  **Parcel profile.** The tool shows the parcel outline on a map with its ID, lot area, frontage, zoning district, overlays, flood zone, existing buildings, and recent permits and variances. Each item has its source.
3.  **Describe the proposal.** The admin picks a building type and fills in bedrooms, bathrooms, conditioned square feet, stories, footprint size, and height. For an addition, they also enter the added area. For a garage, they enter its size and how vehicles enter.
4.  **Assessment.** A checklist grouped by topic: Zoning, Building code, Site and right-of-way, Utilities, Flood and environment, and Reviews and approvals. Every line shows its status, value, the proposal's value, citation, and as-of date.
5.  **3D view.** Neighboring buildings and terrain, the parcel boundary, setback lines, the buildable envelope, and a massing block for the proposed building. Lines that break a rule turn red.
6.  **Resolve checks.** The admin works the NEEDS CHECK list: reads the document, records the answer and its source, and the line turns VERIFIED with their name on it.
7.  **Save and export.** The assessment is saved with a snapshot of every source used. It exports as a PDF report with every citation listed, ready to hand to whoever prepares the permit set.

Changing any input (for example, 2 stories to 1) reruns the assessment immediately. The checklist shows what changed.

## 4. Features (must-haves)

Each feature lists its acceptance criteria. These define "done."

### F1. Address and parcel search

A single search bar that accepts a street address or a parcel ID (formats `010-067008` or `01006700800`).

**Done when:** an address resolves to exactly one parcel using an official address-point layer, which carries the parcel ID. A geocoded point is a fallback only, and it is never used to look up zoning. Zoning is looked up by the parcel polygon, because a point can land in the street. If the address matches no parcel or several parcels, the admin picks one, and the choice is recorded. Addresses outside Columbus city limits get a clear "outside pilot jurisdiction" message, not a partial answer.

### F2. Parcel profile

Everything known about the lot, each item with its source and as-of date: parcel ID, tax district, owner of record, legal description, land use or class code, lot area, frontage and depth, existing buildings (footprint, year built, floor area), zoning district and height district, overlays (historic or design review, planning, commercial, airport, flood, special parking), area commission, recent building permits, BZA and council variances, and pending rezonings.

**Done when:** lot area, frontage, and depth computed from the polygon are labeled COMPUTED with the method shown. A field the county publishes with unclear units (for example "legal acres") is not used until its units are confirmed. A parcel split between two zoning districts is flagged NEEDS CHECK, not resolved by picking one.

### F3. Proposal inputs

Building type (single-family home, ADU attached or detached, addition, remodel, detached garage or accessory building), bedrooms, bathrooms, conditioned floor area, stories, footprint, height to the highest point, and garage size and access. For an addition, the existing floor area comes from the parcel record and the admin can override it.

**Done when:** inputs are validated (for example, an ADU can't be larger than the house) and every change reruns the assessment in under 2 seconds once parcel data is cached.

### F4. Rules engine and checklist

Runs every active rule in the library that applies to this jurisdiction, district, overlays, and building type, and checks the proposal against it.

**Done when:** the engine is deterministic, so the same inputs and the same rule library version always give the same output. Each result carries a status from section 2, the rule's citation, and the inputs used. Rules that apply but have no verified value appear as NEEDS CHECK. The checklist can be filtered by status and topic.

### F5. Citations and evidence

Every line links to its source: code section and ordinance number, data layer and query, or document and page. It shows the date the source was current and when it was last checked.

**Done when:** a plans examiner reading the exported report could find every cited source without asking. Licensing limits apply: if code text can't be shown verbatim (section 7), the report shows the section number, a link, and Merkhet's own short paraphrase, labeled as a paraphrase.

### F6. Human checks (NEEDS CHECK queue)

Each unverifiable item becomes a task that says what to find, where to find it (link, office, phone or form), and who usually answers. When resolved, it records the answer, the source, the person, and the date.

**Done when:** an assessment shows how many checks are open, and the export states "N items not yet verified" on its first page. An assessment with open checks can be saved and exported but is visibly marked incomplete.

### F7. 3D site view

Terrain, neighboring buildings with real heights, the parcel boundary, setback lines, the buildable envelope (setbacks plus the height limit), and the proposed massing. Details are in section 13.

**Done when:** the massing updates with the inputs, a rule failure is visible in 3D, and every height and line shown comes from verified or computed data. Anything that isn't is drawn differently and labeled.

### F8. Saved assessments and history

Assessments are saved with a snapshot: rule library version, data source dates, inputs, and results. They can optionally be linked to a Merkhet project, but this is never required and never affects the project.

**Done when:** reopening an old assessment shows exactly what it showed then, and offers "rerun with current rules," which highlights any differences.

### F9. Report export

A PDF with the parcel profile, inputs, the full checklist with citations, open checks, a 2D site plan diagram (parcel, setbacks, footprint), a 3D snapshot, and a source list with as-of dates.

**Done when:** the PDF stands alone without the app, carries a disclaimer that it is research for permit preparation and not a city determination, and lists the rule library version.

### F10. Rule library admin

The screen where rules are written, verified, versioned, and retired. Details are in section 6.

**Done when:** no rule reaches an assessment without a named verifier and a source. Every change is versioned, and old assessments keep pointing to the version they used.

### F11. Source change watch

A list of the sources each rule depends on, with a scheduled check for changes. Examples are Municode's "Recent Changes" for the Columbus code, the Ohio Board of Building Standards page for the code update, and the dates of zoning map layers.

**Done when:** a change to a watched source puts the affected rules into "re-verify" status and shows a banner on assessments that used them. Two changes are known to be coming now (section 16).

### F12. "This is wrong" feedback

Any line can be flagged with a note. Flags go to the rule library as review items, so a wrong rule gets fixed at the source rather than patched in one assessment.

**Done when:** a flag shows the line, the assessment, the inputs, and the note, and resolving it records what changed.

## 5. Later features

- **Ask about this site.** A question box that answers only from the assessment's own verified lines and cited documents, quoting the citation. If the answer isn't there, it says so. It must never generate a new rule.
- **Draft site plan export.** A dimensioned site plan sheet (parcel, setbacks, footprint, driveway) as a starting point for the permit set.
- **More jurisdictions.** Suburbs around Columbus first, since they share the county's parcel data, then other Ohio cities, then other states (section 10).
- **Comparable approvals.** Nearby permits and variances for similar projects, from the city's public permit and variance layers, shown as precedent and never as a rule.

## 6. The rule library

The rule library is the heart of the product. Most of the hard work is writing it and keeping it current. A rule is a structured, human-verified statement of one requirement.

### What a rule contains

| Field               | Purpose                                                                                                                                                                                                                   |
|---------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Jurisdiction        | For example, City of Columbus. Rules from the state apply to every Ohio jurisdiction.                                                                                                                                     |
| Topic               | Zoning, building code, site and right-of-way, utilities, flood and environment, or reviews and approvals.                                                                                                                 |
| Applies when        | Conditions: districts, overlays, building types, lot conditions (corner lot, lot width 40 ft or less, flood zone, pre-1959 lot of record). Written as structured conditions, not prose.                                   |
| Requirement         | A fixed value, a formula over parcel or proposal values, a yes/no requirement (for example, "Certificate of Appropriateness required"), or a document requirement (for example, "boundary survey required on site plan"). |
| Unit and comparison | For example ft, sf, %, and minimum, maximum, or the larger of two values.                                                                                                                                                 |
| Citation            | Source document, section, ordinance or edition, URL, page, and a "current through" date.                                                                                                                                  |
| Source excerpt      | The exact source text the rule was written from, stored privately for verification only. Whether it can be shown to users depends on licensing (section 7).                                                               |
| Verification        | Who checked it against the source, when, and how (read the official text or got a city confirmation).                                                                                                                     |
| Status              | Draft, active, needs re-verification, or retired. Only active rules run.                                                                                                                                                  |
| Version             | Every edit makes a new version. Assessments record which versions they used.                                                                                                                                              |

### Lifecycle

**Draft** (written by an admin, optionally with an AI helper) → **Verified** (a second person checks it word for word against the source and signs off) → **Active** → **Needs re-verification** (a watched source changed, or someone flagged it) → back to Active, or **Retired**.

**Two-person rule.** The person who drafts a rule can't be the one who verifies it. In a two-person firm this is a light step, but it is what makes the "verified" label mean something.

## 7. Columbus data sources and access

Researched December 2, 2026 with live queries where possible. The full notes, URLs, and fetch logs are in `research/`. **Access** means whether software may fetch the source automatically, based on its robots.txt, terms, and technical barriers.

| Source                                                                                             | What it gives                                                                                                                                                                                                                                                                                       | Format                                                    | Access                                                                                                                                                                                                                                                 |
|----------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Franklin County Auditor parcels** — (gis.franklincountyohio.gov ParcelFeatures)                  | Parcel polygon, parcel ID, owner, legal description, class and use codes, year built, floor area, rooms, values, sales, flood flag (about 120 fields). The polygon updates every weeknight, and the building tables monthly.                                                                        | Map service (query by point or polygon) and bulk download | **[OPEN]** Tested live. No robots.txt found. Data is provided "as is," with no stated limit on automated use.                                                                                                                                    |
| **Address points** — (Franklin County and City of Columbus)                                        | Official address locations, each carrying the parcel ID, so an address links straight to its parcel.                                                                                                                                                                                                | Map service and download                                  | **[OPEN]**                                                                                                                                                                                                                                       |
| **Ohio statewide geocoder** — (maps.ohio.gov LBRS locator)                                         | Address to coordinates, with a match score.                                                                                                                                                                                                                                                         | Geocode service                                           | **[OPEN]** Tested live, score 100. The Census geocoder is a weaker national fallback because it interpolates.                                                                                                                                    |
| **Columbus zoning map** — (gis.columbus.gov Applications/Zoning)                                   | Base zoning (including the new Zone In districts), height district, rezoning ordinance, proposed rezonings, BZA and council variances, pending variances, historic and design review areas, planning and commercial overlays, area commissions, flood, airport noise, special parking, city limits. | Map service, query by polygon                             | **[OPEN]** Tested live. Query with the parcel polygon, not a point.                                                                                                                                                                              |
| **Columbus building and zoning layers** — (gis.columbus.gov Schemas/BuildingZoning)                | Building permits (type, status, date, area), site engineering permits, code enforcement cases, variances.                                                                                                                                                                                           | Map service                                               | **[OPEN]**                                                                                                                                                                                                                                       |
| **Columbus City Code, Title 33 Zoning** — (library.municode.com)                                   | The zoning rules themselves (residential districts in Ch. 3332, parking in 3312, site standards in 3321, flood plain in 3385, and others). Title 34 holds the new 2024 code.                                                                                                                        | JavaScript-only web app                                   | **[RESTRICTED]** robots.txt blocks AI agents by name, and the terms forbid systematic scraping and building products from the content. **Do not scrape.** Rules are written by hand from the text (section 6). See open question 1 on licensing. |
| **Residential Code of Ohio** (2019 RCO, OAC 4101:8, based on the 2018 IRC) — (codes.ohio.gov, ICC) | Building code: permits, drawings, structure, egress, fire separation, and energy (climate zone 5A).                                                                                                                                                                                                 | Filed PDFs (state). Paid web app and PDF (ICC).           | **[RESTRICTED]** codes.ohio.gov blocks all bots in robots.txt. ICC and UpCodes block AI agents and sell the text (\$129 PDF, single user). Cite section numbers. Showing text needs a license.                                                   |
| **Columbus Building & Zoning Services documents** — (columbus.gov)                                 | Residential plan requirements, zoning site plan form, plan review checklist, submission standards, detached garage sheet, ADU handbook, design criteria (CIC-09), 2026 fee schedule.                                                                                                                | HTML and PDF                                              | **[MIXED]** Most pages and PDFs are open to crawlers. Some paths are disallowed in robots.txt. Download the PDFs once by hand, store them as versioned sources, and watch them for changes.                                                      |
| **Footprints with heights** — (Franklin County BaseMap Reference_Data)                             | Building outlines with base elevation, roof elevation, and roof height. This is the source for neighbors in 3D.                                                                                                                                                                                     | Map service                                               | **[OPEN]** Tested live (Ohio Statehouse returned a height of 153.1 ft).                                                                                                                                                                          |
| **Terrain** — (USGS 3DEP, Columbus 2019 LiDAR)                                                     | High-density point cloud (QL0) and a 1-ft bare-earth elevation model for all of Franklin County. The Auditor also publishes 2-ft contours.                                                                                                                                                          | Download and elevation service                            | **[OPEN]** Public domain.                                                                                                                                                                                                                        |
| **FEMA flood maps (NFHL)**                                                                         | Flood zone, and the map panel number and date the site plan needs.                                                                                                                                                                                                                                  | Map service                                               | **[OPEN]** Tested live. Use FEMA's map, not the city's copy, as the source of record.                                                                                                                                                            |
| **Wetlands and soils** — (USFWS NWI, USDA SSURGO)                                                  | Mapped wetlands, and soil type for screening.                                                                                                                                                                                                                                                       | Map service                                               | **[OPEN]** For screening only. A wetland delineation or soils report is professional work (section 8).                                                                                                                                           |
| **Right-of-way** — (Franklin County Auditor)                                                       | Right-of-way polygons, used to compute street width.                                                                                                                                                                                                                                                | Map service                                               | **[OPEN]** Street width is COMPUTED.                                                                                                                                                                                                             |
| **Legislation** — (Columbus Legistar API)                                                          | Rezoning and variance ordinances that hold the conditions for limited-overlay, CPD, and PUD lots.                                                                                                                                                                                                   | API, no token needed                                      | **[PARTIAL]** Ordinances before 2003 are scanned images, and those before 1986 need a records request.                                                                                                                                           |
| **County Recorder**                                                                                | Deeds, plats, easements, deed restrictions.                                                                                                                                                                                                                                                         | Search with OCR over scanned images                       | **[HUMAN ONLY]** robots.txt disallows AI agents and nearly everything for other bots. Downloads need an account. A person pulls documents.                                                                                                       |
| **Permit portal** — (Accela Citizen Access, portal.columbus.gov)                                   | Permit records and applications.                                                                                                                                                                                                                                                                    | Web app                                                   | **[HUMAN ONLY]** Applying needs a login and accepting terms. The tool never submits.                                                                                                                                                             |
| **Water and sewer**                                                                                | Main locations, capacity, tap availability.                                                                                                                                                                                                                                                         | None public                                               | **[HUMAN ONLY]** No public map service was found. Ask the city or call Ohio 811. Tap fees are published (sewer: \$85 permit, \$45 per foot of frontage, and a \$3,892 capacity charge for a standard 3/4-inch tap).                              |

During research, this environment's network proxy blocked direct requests to government hosts, so pages were fetched through two web-fetch services. That says nothing about the hosts themselves. The production service must honor each source's robots.txt and terms as listed above.

## 8. Where automation stops: human gates

These items can't be verified from public data, or the source forbids automated access. Each one becomes a standard NEEDS CHECK item with these instructions.

| Item                                               | Why it can't be automated                                                                                                                                                                     | Who answers / where                                                                                                                                                                |
|----------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Front building line (setback)                      | Set by the 3332.21 table by street classification (Multimodal Thoroughfare Plan), with corner-lot rules in 3332.22. The table didn't come through in research and needs a careful human read. | Admin reads C.C. 3332.21–.22 once per street class and enters it as rules. Confirm edge cases with a BZS zoning plans examiner.                                                    |
| Easements, plats, deed restrictions, HOA covenants | Private records, scanned, and the Recorder forbids bots. The Auditor's easement layer is points only.                                                                                         | Franklin County Recorder (person searches), title report, HOA documents from the owner.                                                                                            |
| Limited overlay, CPD, PUD conditions               | The zoning layer's text field is a placeholder. Conditions live in ordinances, and older ones are scanned.                                                                                    | Legistar ordinance text. Records request for pre-1986. BZS for registered plans.                                                                                                   |
| Variance conditions on the lot                     | Conditions are in the variance record, not the map.                                                                                                                                           | Permit portal record or BZA results.                                                                                                                                               |
| Historic or design review                          | A Certificate of Appropriateness is a discretionary review, not a rule.                                                                                                                       | The commission named in the historic layer (German, Italian, or Victorian Village Commission, Historic Resources Commission, University Impact District Review Board, and others). |
| Area commission review                             | Advisory process, with no fixed rules.                                                                                                                                                        | The area commission named in the zoning layer.                                                                                                                                     |
| Nonconforming or grandfathered lots and buildings  | Depends on history the data doesn't hold.                                                                                                                                                     | BZS zoning. A zoning confirmation letter is the only city-certified answer.                                                                                                        |
| Water and sewer availability and capacity          | No public data.                                                                                                                                                                               | Columbus Division of Water and Division of Sewerage and Drainage. Ohio 811 before digging (2 working days' notice).                                                                |
| Soils, wetlands, stream corridor                   | Maps are screening only. The city assumes 1,500 psf soil bearing without a report.                                                                                                            | Geotechnical engineer, wetland delineation, Stormwater Drainage Manual (2026 edition, stream corridor protection zone).                                                            |
| Flood specifics                                    | Freeboard and floodplain construction rules are in C.C. Ch. 1150 and 3385, which weren't retrieved.                                                                                           | Admin writes rules from the text. Elevation certificate from a surveyor.                                                                                                           |
| Professional seal                                  | City submission standards ask for a design professional seal on every sheet, but whether this applies to 1–3 family homes is unclear.                                                         | BZS building plan review (one call, then make it a rule).                                                                                                                          |
| Conflicting city documents                         | Shed permit threshold: a city FAQ says 120 sf, while the state code and another city sheet say 200 sf. The city's design wind speed of 90 mph also needs confirming.                          | BZS. Record the answer as the rule's source.                                                                                                                                       |
| Sidewalk and street tree requirements              | Case by case. The street tree permit form is a third-party web form.                                                                                                                          | Department of Public Service (905 permit), Recreation and Parks Forestry.                                                                                                          |
| Code interpretations                               | Official interpretations aren't searchable as data.                                                                                                                                           | Ohio Board of Building Standards interpretations, BZS.                                                                                                                             |

## 9. Columbus starter rules

These come from Chapter 3332 (residential districts), read during research and current through Ord. 2526-2025 (November 24, 2025). **They are inputs to the verification step, not finished rules.** Each one still needs the two-person check against the official text before it goes active.

| Rule                       | Requirement                                                                                                                                                                                                                                                                                                                                                                                                                           | Section           |
|----------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------|
| Minimum lot width          | 50 ft in R-1, R-2, R-3, R-2F, R-4. 60 ft SR. 80 ft RR. 100 ft LRR and RRR.                                                                                                                                                                                                                                                                                                                                                            | 3332.05           |
| Minimum lot area           | R-1 7,200 sf. R-2 and R-3 5,000 sf. R-2F 6,000 sf for a single-family home. R-4 5,000 sf for a single-family home.                                                                                                                                                                                                                                                                                                                    | 3332.06–.15       |
| Lots of record before 1959 | A detached single-family home is allowed on a lot of record as of January 14, 1959, regardless of width and area.                                                                                                                                                                                                                                                                                                                     | 3332.16           |
| Lot coverage               | All buildings and roofed structures cover at most 50% of the lot.                                                                                                                                                                                                                                                                                                                                                                     | 3332.18           |
| Side yards                 | Minimum 5 ft each side (7.5 ft in rural districts, 3 ft on lots 40 ft wide or less). Both sides together must total 20% of lot width, capped at 16 ft.                                                                                                                                                                                                                                                                                | 3332.25           |
| Rear yard                  | 25% of lot area.                                                                                                                                                                                                                                                                                                                                                                                                                      | 3332.27           |
| Height                     | 35 ft (or as set by the height district).                                                                                                                                                                                                                                                                                                                                                                                             | 3332.29           |
| Front building line        | **[NEEDS CHECK]** Table by street class, plus corner-lot reductions.                                                                                                                                                                                                                                                                                                                                                            | 3332.21–.22       |
| Detached garage            | Up to 720 sf or 1/3 of the house's floor area. 15 ft tall. At most 45% of the rear yard. Not in an easement. 20 ft maneuvering area.                                                                                                                                                                                                                                                                                                  | 3332.38           |
| ADU                        | Allowed in all residential districts. Size is the larger of 1,000 sf or 65% of the house, and never more than the house. Height 25 ft. Lot coverage up to 65%. No extra parking. A detached ADU goes in the rear yard: one may cover 45% of it, two 55%. No owner-occupancy rule. It must follow any limited overlay on the lot. Cite the code, not the ADU handbook (the handbook cites the wrong section for how many are allowed). | 3332.355          |
| Parking                    | **[NEEDS CHECK]** Two spaces per unit for 1–3 unit dwellings, seen only in variance texts and not yet in Ch. 3312 itself.                                                                                                                                                                                                                                                                                                       | 3312.49           |
| Permit not needed          | Sheds up to 200 sf (but see the 120 sf conflict in section 8), fences up to 6 ft, retaining walls up to 4 ft.                                                                                                                                                                                                                                                                                                                         | RCO 105.2         |
| Drawings must show         | A detailed site plan drawn from a boundary survey. FEMA map data in flood areas.                                                                                                                                                                                                                                                                                                                                                      | RCO 106.1.3       |
| Energy (climate zone 5A)   | Ceiling R-49. Walls R-20 or R-13+5. Air leakage 5 air changes per hour or less, tested. Duct leakage 4 cfm per 100 sf or less. Alternative compliance paths allowed.                                                                                                                                                                                                                                                                  | RCO 4101:8-11-01  |
| Design criteria            | Frost depth 32 in. Snow load 20 psf. Wind speed 90 mph (confirm, section 8).                                                                                                                                                                                                                                                                                                                                                          | CIC-09            |
| Fees (2026)                | New house or addition \$1,100. Alteration or accessory building \$385. Deck \$350.                                                                                                                                                                                                                                                                                                                                                    | 2026 fee schedule |
| Stormwater                 | 2026 manual for designs submitted after September 8, 2026. Construction controls once disturbance reaches 2,000 sf. No building in the stream corridor protection zone.                                                                                                                                                                                                                                                               | SDM 2026          |
| Ohio EPA stormwater permit | Needed at 1 acre of disturbance or more, or if the lot is part of a larger permitted development (individual lot notice of intent).                                                                                                                                                                                                                                                                                                   | OHC000006         |

Not yet read: Ch. 3312 (parking), 3321 (site standards, sheds, fences), 3333 (apartment districts), 3370 (limited overlay), 3385 (flood plain), Title 34 (2024 code districts), Ch. 3116 (historic), and Ch. 1150 (floodplain). These are part of building the rule library.

## 10. Architecture: a module today, a service tomorrow

Build it inside Merkhet for now, but as a self-contained unit that could be copied into its own repository and sold to other firms with no rewrites. The boundary rules matter more than any library choice.

Host app (Merkhet today; another firm's app or a standalone shell later)
  Navigation, login, admin check. Embeds the Site Assessment UI and passes a
  signed "who is this admin, which firm" token.
        |
        | service contract only (section 12)
        v
+-- Site Assessment module (own folder, own data, own config) ---------------+
Everything inside the brown box ships together. The host only sees the contract.

### Boundary rules (non-negotiable)

1.  **One folder.** All code, data definitions, migrations, config, and tests for Site Assessment live under one top-level folder. Nothing outside it imports from inside it except through the contract.
2.  **No reaching into Merkhet.** The module never imports Merkhet's types, database helpers, auth helpers, or UI kit internals. It may use shared generic libraries, but not Merkhet's own code.
3.  **Own data.** Its tables live in their own schema or namespace with their own migrations. It never reads or writes Merkhet tables. The optional link to a Merkhet project is an opaque ID string supplied by the host.
4.  **Identity comes from the host.** The host tells the module who the user is, their role, and their firm (tenant), through a signed token or a trusted server-side call. The module does its own admin check on every request.
5.  **Multi-tenant from day one.** Every saved row carries a tenant ID, even though Merkhet is the only tenant. Rules can be shared (jurisdiction rules) or firm-specific (a firm's own notes).
6.  **Config, not code, per jurisdiction.** Adapters are registered by jurisdiction. Adding a city means a new adapter and new rules, with no change to the engine or UI.
7.  **Own secrets and settings.** Keys for map tiles or other services belong to the module's config, not Merkhet's.
8.  **Cache with provenance.** Fetched source data is cached with its source URL, query, and fetch time. The cache can be refreshed but is never edited by hand.

**The lift-out test:** copy the folder into an empty project, give it a database and a minimal host shell that issues identity tokens, and it runs. Make this a check in the build (a script that fails if anything outside the folder is imported).

## 11. Data model

Logical model. Names are suggestions.

| Entity              | Key fields                                                                                                                                                                                                                  |
|---------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| tenant              | id, name (the firm)                                                                                                                                                                                                         |
| jurisdiction        | id, name, parent (Columbus → Ohio), adapter key, active                                                                                                                                                                     |
| source              | id, jurisdiction, kind (code, map layer, document, data service), title, URL, edition or ordinance, current-through date, access policy (open, restricted, human only), watch schedule, last checked                        |
| rule / rule_version | rule id, version, jurisdiction, topic, applies-when conditions, requirement (value, formula, yes/no, document), unit, comparison, source id, section, page, excerpt (private), status, drafted by, verified by, verified at |
| parcel_snapshot     | parcel ID, jurisdiction, geometry, attributes, per-field source and fetch time                                                                                                                                              |
| assessment          | id, tenant, parcel snapshot, proposal inputs, rule versions used, source dates, created by, created at, optional host project ref, status (complete or has open checks)                                                     |
| assessment_line     | assessment, rule version, status (verified, computed, needs check, not allowed), required value, proposed value, formula and inputs, citation                                                                               |
| human_check         | assessment line, what to find, where, answer, answer source, answered by, answered at                                                                                                                                       |
| feedback_flag       | assessment line, note, raised by, resolution, resolved by                                                                                                                                                                   |

## 12. Service contract

The only surface the host uses. It is written as operations, so it can be an in-process call today and HTTP later.

    searchParcels(query)                       → [{ parcelId, address, jurisdiction, matchQuality }]
    getParcelProfile(parcelId)                 → profile with per-field source + as-of
    runAssessment(parcelId, proposal)          → { lines[], openChecks, envelope, ruleLibraryVersion }
    saveAssessment(parcelId, proposal, hostProjectRef?) → assessmentId
    getAssessment(assessmentId)                → saved assessment exactly as it was
    rerunAssessment(assessmentId)              → new result + diff against saved
    resolveCheck(checkId, answer, source)      → updated line
    flagLine(lineId, note)                     → flagId
    exportReport(assessmentId)                 → PDF
    getSiteScene(parcelId, proposal)           → 3D scene data (section 13)
    -- rule library (admin) --
    listRules(filter) · draftRule(rule) · verifyRule(ruleId, version) · retireRule(ruleId)
    listSources() · checkSourceChanges()

Every call carries the host-issued identity (user, role, tenant). Every response that states a fact carries its source.

## 13. 3D view

Its job is to show the rules in space, so an admin can see whether the proposed building fits, not to render a pretty house.

### Layers

| Layer                                | Source                                                                                                                | Status shown                                               |
|--------------------------------------|-----------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------|
| Terrain                              | USGS 3DEP 1-ft bare-earth model (Columbus 2019 LiDAR)                                                                 | **[VERIFIED]**                                       |
| Neighboring buildings                | Franklin County footprints, extruded from base elevation to roof elevation. Flat-topped boxes, labeled as simplified. | **[VERIFIED]** heights                               |
| Parcel boundary                      | Auditor parcel polygon                                                                                                | **[VERIFIED]**                                       |
| Setback lines and buildable envelope | Setback rules applied to the polygon, extruded to the height limit                                                    | **[COMPUTED]** Dashed where a setback is NEEDS CHECK |
| Proposed massing                     | Proposal inputs (footprint, stories, height), placed by the admin inside the lot                                      | Proposal. Red where it breaks a rule.                      |
| Aerial imagery (optional)            | Ohio statewide imagery, as a ground texture                                                                           | Context only                                               |

### Rules for the 3D view

- No inferred heights. Buildings with no measured height are drawn as flat outlines and labeled "height unknown." Some third-party 3D building sets estimate heights, so they can't be used as fact.
- **Photorealistic 3D map tiles** (for example Google's) may only be an optional visual backdrop that can be toggled. Their terms forbid caching, measuring, tracing, or mixing with other maps, and they require visible credits. Nothing measured may come from them. Check their commercial terms before the product is sold to other firms.
- The admin can drag and rotate the massing inside the lot. Its position is saved with the assessment and drives the setback checks (distance to each lot line, computed).
- Units are feet. The scene uses the Ohio State Plane South coordinate system (feet) for measurements, so distances match the county's data.

## 14. Acceptance testing

Austin and Kolb should supply 10 to 15 real Columbus addresses with known outcomes (past permits that were approved or got correction letters). Until then, test with a set that covers:

- An ordinary R-3 lot (for example, Clintonville) with a single-family home, and again with a detached ADU.
- A narrow lot 40 ft wide or less (the 3 ft side yard rule).
- A corner lot (front building line reduction, NEEDS CHECK).
- A lot in a historic district, such as German Village (Certificate of Appropriateness gate).
- A lot in one of the new Zone In districts (UCR or UGN).
- A lot touching a FEMA flood zone.
- A lot with a council variance or limited overlay.
- A pre-1959 substandard lot of record.
- An address outside city limits but in Franklin County (must refuse cleanly).
- A detached garage over 720 sf (must show NOT ALLOWED).

**Pass criteria:** every line has a status and a citation. No rule that a Merkhet admin knows applies is missing. Each COMPUTED value can be redone by hand. Running the same address twice gives identical output.

## 15. Build order

1.  **Foundation.** Module folder, boundary check, its own data schema, host identity handoff, admin-only tab in Merkhet.
2.  **Columbus adapter.** Address search, parcel profile, zoning and overlays by polygon, flood, footprints. Cache with provenance.
3.  **Rule library.** Data model, admin editor, two-person verification, versioning. Load and verify the Chapter 3332 starter rules plus the building code and site items in section 9.
4.  **Rules engine and checklist.** Statuses, formulas, citations, NEEDS CHECK items from section 8.
5.  **Human checks, saved assessments, history.**
6.  **Report export.**
7.  **3D view.** Terrain, neighbors, envelope, massing.
8.  **Source watch and feedback flags.**
9.  **Acceptance run** on the real addresses from Austin and Kolb.

Steps 1 to 6 are useful on their own and can ship before the 3D view.

## 16. Open questions

| \#  | Question                                                                                                                                                                                  | Why it matters                                                                                 |
|-----|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| 1   | Can we show code text, or only cite it? Options: cite section and link only (free), license the ICC Ohio code and Municode content, or ask the City for permission to reproduce Title 33. | Decides whether the report quotes rules or paraphrases them.                                   |
| 2   | **Zone In Phase 2** has its final public hearing on December 9, 2026. It would rezone more than 70,000 parcels (about 41% of the city).                                                   | Many starter rules may change within days. Build the source watch early and plan to re-verify. |
| 3   | The **Residential Code of Ohio update** is in review (drafts dated September 23, 2026, with no adoption date yet). It removes the IRC electrical chapters.                                | Building code rules need re-verifying when it takes effect.                                    |
| 4   | Who owns the rule library day to day (writing rules, verifying them, answering flags)? It is the ongoing cost of this product.                                                            | Without an owner, rules go stale and the "verified" label stops being true.                    |
| 5   | Should an assessment ever be backed by a city **zoning confirmation letter** for high-stakes lots?                                                                                        | It is the only city-certified answer for a parcel.                                             |
| 6   | Is the photorealistic 3D backdrop wanted, given its licensing limits and cost?                                                                                                            | It is optional. The verified 3D view works without it.                                         |
| 7   | Which Columbus suburbs should come next? They share the county's parcel and footprint data, so only zoning and rules are new.                                                             | Cheapest path to a second jurisdiction and a sellable product.                                 |
