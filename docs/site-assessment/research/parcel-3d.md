# Parcel, Geospatial and 3D Data Sources: Columbus / Franklin County, OH

Research date: 2026-12-02. Every row marked **VERIFIED (live)** was fetched during this session and the response is summarized here. Rows marked **VERIFIED (doc)** were confirmed by reading the official page. Rows marked **NOT VERIFIED** are leads I could not confirm, and they must not be used as facts.

## How the research was done (and limits)

- Direct `curl` from the sandbox failed: the agent proxy returned `CONNECT tunnel failed, response 403` for every government host. That is a limit of this sandbox, not a block by the sites.
- Pages and endpoints were fetched through Firecrawl scrape, which ran out of daily credits partway through, and then through WebFetch.
- Test location: Ohio Statehouse, lon/lat **-82.9993, 39.9612** (WGS84).
- What I could not test:
  - USDA Soil Data Access needs HTTP POST, which none of my tools could send.
  - I did not query the Google 3D Tiles API or check Columbus coverage (it needs an API key).
  - I did not query the OGRIP statewide parcels layer or the LBRS address point layer live: the URL was too long for WebFetch, and Firecrawl credits had run out.

---

## 1. Address to parcel

### 1a. Franklin County Auditor tax parcel layer (ArcGIS REST). PRIMARY. VERIFIED (live)
- **Endpoint:** `https://gis.franklincountyohio.gov/hosting/rest/services/ParcelFeatures/Parcel_Features/MapServer/0` (layer "Tax Parcel")
- **Service metadata:**
  - ArcGIS Server 11.3. Capabilities: `Map,Query,Data`.
  - Formats: JSON, geoJSON, PBF. `maxRecordCount` 3000. `supportedExtensions: FeatureServer, WFSServer`.
  - Native spatial reference: EPSG 3735 (NAD83 Ohio South, US feet). It accepts `inSR=4326`.
  - Copyright text: "Franklin County Auditor".
- **Live point-in-polygon query that worked:**
  ```
  https://gis.franklincountyohio.gov/hosting/rest/services/ParcelFeatures/Parcel_Features/MapServer/0/query?geometry=-82.9993,39.9612&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json
  ```
  The query returned one feature:
  - PARCELID `010-067008`, LOWPARCELID `01006700800`
  - Owner "STATE OF OHIO CAPITOL"; CLASSCD `610` "EXEMPT PROPERTY OWNED BY STATE OF OH"
  - Tax district `010` CITY OF COLUMBUS; school district `2503` COLUMBUS CSD
  - STATEDAREA (legal acres) 432870.0; ACRES (GIS) 9.9376; BLDGAREA 798272
  - Legal description "S HIGH ST / E BROAD ST / RESERVE"; ZIP 43215
  - Note: STATEDAREA 432870 looks like square feet rather than acres for this parcel. Unit consistency should be checked on residential parcels before relying on this field.
- **Parcel ID format:**
  - Dashed: `DDD-NNNNNN`, where the first 3 digits are the tax district (010 = City of Columbus).
  - Undashed 11-character form (LOWPARCELID): `01006700800`.
  - The auditor's search page says to enter the ID without dashes. Wildcards are allowed, for example `010287*`.
- **Facts available per parcel (field list from the layer schema):**
  - Site address, ZIP, owner names, owner and tax mailing addresses
  - Sale date and price
  - Legal description (3 lines), subdivision or condo name
  - Class code and description, use code
  - Legal acres and GIS acres, shape area and perimeter (feet)
  - Residential details: year built, effective year built, floor area above and below grade, structure type, rooms, beds, baths, half baths, basement, attic, heat/AC, wall, condition, grade, height, floor count
  - Building area
  - Land, building and total values (base, TIF and exempt), current-year tax
  - Flags: CAUV, homestead, owner-occupied, rental, flood, water/sewer service
  - LASTUPDATE
- **Lot dimensions:** there are no frontage or depth fields. Compute them from the polygon geometry (`returnGeometry=true`, feet in EPSG 3735), or get them from the CAMA "Land" table (see 1c).
- **Other layers in the same service:**
  - 1 Subdiv and Condo Bndy
  - 2 Drops and Adds
  - 3 **Easements** (point layer, so location markers only, not easement geometry)
  - 4 Original Lot Lines
  - 5 Lots
  - 6 **Right of Way** (polygons)
- **License:** ArcGIS item `3b1c75018fca40c8b24083fd48197e74` ("Parcel Boundaries", status `public_authoritative`). Its licenseInfo says, in summary:
  - The data is prepared from the Auditor's real property inventory.
  - Users should consult the primary source to verify it.
  - The county and its vendors assume no legal responsibility.
  - Discrepancies should be reported to the Real Estate Division.
  - The terms do not prohibit commercial use and grant no explicit open license.
  - Source: https://www.arcgis.com/sharing/rest/content/items/3b1c75018fca40c8b24083fd48197e74?f=json
- **Auditor site disclaimer** (https://auditor.franklincountyohio.gov/Auditor/Disclaimer): materials are provided "as is" with no warranties, and there is no liability. It says nothing about commercial use, resale or automated access.
- **Robots/automation:**
  - `property.franklincountyauditor.com/robots.txt` returns 404, so no robots file exists.
  - `www.franklincountyauditor.com/robots.txt` redirects to the home page, so no robots file exists.
  - The REST service needs no token, shows no captcha and has no login.
- **Human in loop:** none needed for lookup. The disclaimer advises verifying against the primary source.
- **Scope:** Franklin County only. The same Esri "Parcel Publishing / LGIM" schema is common in other counties, but field names vary.

### 1b. Auditor property search website (iasWorld web, Tyler Technologies). VERIFIED (live)
- **URL:** https://property.franklincountyauditor.com/_web/search/commonsearch.aspx?mode=parid
- **Live result:** HTTP 200, no captcha seen.
  - The page showed "Data Current as of December 01, 2026", which suggests daily refresh.
  - It also showed a banner: "The System is currently unavailable due to maintenance."
  - Search modes: owner, address, parcel ID, subdivision/condo, advanced, map, intersection. Up to 500 results per search.
- **Use:** this is the human-facing record. Link to it as the citation, but do not scrape it. The REST layer and the CSV extracts carry the same data more reliably.

### 1c. Auditor FTP / bulk downloads. VERIFIED (doc)
- **Page:** https://auditor.franklincountyohio.gov/Auditor/FTP (portal: apps.franklincountyauditor.com)
- **Contents:**
  - **GIS shapefiles "Current_Extracts", "updated every weeknight"**, with archives back to 2002.
  - **CSV "Outside User Files", updated monthly**, with archives back to 2014. Tables: Build, Dwelling, Improvement, **Land**, Parcel, Permit, Sales, Transfer, Value, Tax Detail, SA (special assessments), and others.
  - Parcel CSV.
  - **2-ft contours derived from LiDAR collected March 2019.**
  - Legacy DXF files.
  - Current DWG/DXF comes from the "Data Extractor" tool.
- **Terms:** none stated on the page beyond the site disclaimer. No registration is mentioned.
- **Open-data hub:** https://auditor-fca.opendata.arcgis.com/datasets/parcel-boundaries shows 495,438 records. Hub "Data Updated" reads June 26, 2025, but that is hub metadata. The FTP page says the shapefiles update nightly and the property site shows data current as of 2026-12-01.

### 1d. Ohio statewide parcels (OGRIP). VERIFIED (listed), not queried
- **Endpoint:** `https://services2.arcgis.com/MlJ0G8iWUyC7jAmu/arcgis/rest/services/OhioStatewidePacels_full_view/FeatureServer` (listed on https://das.ohio.gov/technology-and-strategy/ogrip/data_services/rest_service_endpoints)
- **Use:** an Ohio-wide fallback for other Ohio cities. Its schema and freshness were not checked.

---

## 2. Franklin County Recorder (deeds, plats, easements). VERIFIED (doc + robots)
- **Search:**
  - Current: https://franklin.oh.publicsearch.us/ (GovOS "Vanguard" cloud search; the page shows "Certified through 11/30/2026")
  - Legacy: CountyFusion at https://countyfusion5.kofiletech.us/countyweb/login.do?countyname=Franklin. It covers deed indexes 1804–1913.
- **What it holds:**
  - Scanned document images, OCR full-text search, grantor/grantee index, and instrument numbers. Documents include deeds, plats, easements and affidavits.
  - **Downloading images is free, but needs a registered account.** Searching needs no account.
  - Source: Recorder brochure https://www.franklincountyohio.gov/files/assets/public/v/1/recorder/documents/brochure-public-records-search-access-0426.pdf
- **robots.txt** (https://franklin.oh.publicsearch.us/robots.txt) blocks automated use:
  - It is Cloudflare-managed: `Content-Signal: search=yes,ai-train=no,use=reference`.
  - It explicitly disallows ClaudeBot, anthropic-ai, GPTBot and other AI agents.
  - It ends with `user-agent: * Allow: /$ Disallow: /`, which disallows everything except the home page.
  - **Automated or AI retrieval is not permitted.**
- **Human in loop: required.** A staff member must search, view and read the plats and easements. Content is scanned images, so recorded easement locations come only from human reading of the plat or instrument. The tool can deep-link only to the search home page and must ask the user to attach or confirm documents.

---

## 3. Geocoding

| Source | Endpoint | Live test | Cost / terms | Scope |
|---|---|---|---|---|
| **OGRIP LBRS Locator** (State of Ohio) | `https://maps.ohio.gov/arcgis/rest/services/LBRSLocator2023/GeocodeServer/findAddressCandidates?SingleLine=...&f=pjson` | **VERIFIED (live)**: "1 Capitol Square Columbus OH 43215" → `1 CAPITOL SQ, COLUMBUS, OH, 43215`, x=-82.9989765, y=39.961359, score 100 | Free; no key observed | Ohio only |
| **US Census Geocoder** | `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=...&benchmark=Public_AR_Current&format=json` | **VERIFIED (live)**: "1 Capitol Square" returned **no match**. "77 S High St, Columbus, OH 43215" matched at x=-83.000401, y=39.960576 (TIGER address-range interpolation, range 27–99) | Free, public domain | National, but interpolated (not rooftop) and misses some addresses |
| **Franklin County LBRS address points** | `https://gis.franklincountyohio.gov/hosting/rest/services/Addressing/LBRS/MapServer/0` | **VERIFIED (schema)**: 42 fields incl. ADDR_NUM, PRE_DIR, STR_NAME, STR_TYPE, UNIT_NUM, CITY, ZIP, **PID** (parcel ID link), X/Y/Z_COORD, STATUS, LAST_EDIT_DATE; Query enabled, max 2000. Live query not run (URL too long for my fetch tool) | Free; no copyright text | Franklin Co. |
| **Columbus KeyLayers** | `https://maps.columbus.gov/arcgis/rest/services/CityServices/KeyLayers/MapServer` (0 Address Points, 1 Road Centerlines, 2 Corporate Boundary, 3 Parcels) | **VERIFIED (layer list)**; iteminfo shows no license text | Free | City of Columbus |
| **Ohio statewide LBRS address points** | `https://services2.arcgis.com/MlJ0G8iWUyC7jAmu/arcgis/rest/services/Statewide_LBRS_Address_Points/FeatureServer` | Listed by OGRIP; not queried | Free | Ohio |

**Recommendation:**
1. Geocode with the OGRIP locator, or match against Franklin County LBRS address points, which give a rooftop point plus the `PID` parcel link.
2. Then run the point-in-polygon query on the Auditor parcel layer.
3. Use Census only as a national fallback.

Paid national geocoders (Google, Esri World Geocoder, Mapbox, and similar) were not tested.

---

## 4. Building footprints and heights

### 4a. Franklin County building footprints with LiDAR heights. VERIFIED (live). BEST for Columbus
- **Endpoint:** `https://gis.franklincountyohio.gov/hosting/rest/services/BaseMap/Reference_Data/MapServer/1` (layer "Building Footprints")
- **Fields:** `Base_Elev`, `Roof_Elev`, `Roof_Height` (feet), plus last_edited_date. Formats JSON, geoJSON and PBF; max 2000 records.
- **Live query that worked** (60 m buffer around the Statehouse):
  ```
  https://gis.franklincountyohio.gov/hosting/rest/services/BaseMap/Reference_Data/MapServer/1/query?geometry=-82.9993,39.9612&geometryType=esriGeometryPoint&inSR=4326&distance=60&units=esriSRUnit_Meter&spatialRel=esriSpatialRelIntersects&outFields=Base_Elev,Roof_Elev,Roof_Height,last_edited_date&returnGeometry=false&f=json
  ```
  It returned Base_Elev 767.49, Roof_Elev 920.60, Roof_Height 153.11, last_edited_date 1792479361000 (epoch ms, about Oct 2026).
- **Use:** extrude neighbour buildings from base to roof elevation. These are flat roof-top heights, not roof shapes.
- **License:** same Auditor disclaimer; no explicit license text on the layer.
- **Scope:** Franklin County only.

### 4b. National alternatives
| Source | Facts | License | Verified |
|---|---|---|---|
| Microsoft US Building Footprints (https://github.com/microsoft/USBuildingFootprints) | Footprint polygons only, **no heights**; 2019–2020 imagery in focal region, older (~2012) elsewhere; GeoJSON per state, EPSG 4326 | **ODbL** | VERIFIED (doc) |
| Overture Maps buildings (https://docs.overturemaps.org/guides/buildings) | Conflated OSM, Esri Community Maps, Microsoft and Google ML footprints; `height` attribute where available; S3/Azure release paths (e.g. `release/2026-11-18.0/theme=buildings`) | **ODbL** | VERIFIED (doc) |
| OpenStreetMap | Footprints; height/levels tags are sparse | ODbL | Not separately tested |
| Cesium OSM Buildings (https://cesium.com/platform/cesium-ion/content/cesium-osm-buildings/) | 350M+ buildings from OSM; `height` (recorded) and `cesium#estimatedHeight` (3 m per level, minimum 1 level, so estimated) | Must show "© OpenStreetMap contributors"; plus Cesium ion ToS. Commercial use needs a paid ion account (per Cesium's attribution guide, which points to the Plan FAQ) | VERIFIED (doc) |

Note: estimated heights from Cesium or Overture are inferred values. Under the "no AI-inferred facts" rule, label them as estimates or use only measured heights.

---

## 5. Terrain, LiDAR and 3D

| Source | Facts | Format / access | License | Verified |
|---|---|---|---|---|
| **USGS 3DEP – OH_Columbus_2019_B19** | Collected 2019-03-24 to 04-07; **QL0, 12.58 pts/m² as flown**; fully covers Franklin County; NAVD88 (GEOID12B), US ft (EPSG 3754); deliverables: classified LAS 1.4, **1-ft hydro-flattened bare-earth DEM**, 1-ft intensity, 1,250-ft tiles | rockyweb.usgs.gov / The National Map | Public domain (USGS) | VERIFIED (doc) – report: https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/metadata/OH_Columbus_2019_B19/OH_Columbus_2019/reports/OH_Columbus_2019_B19_Lidar_Report.pdf |
| **USGS EPQS (point elevation)** | Live: `https://epqs.nationalmap.gov/v1/json?x=-82.9993&y=39.9612&wkid=4326&units=Feet&includeDate=true` → value **779.67 ft**, resolution 1 (m), AcquisitionDate "0/0/2023" | JSON GET | Public domain | **VERIFIED (live)**; national |
| **OSIP I DEM ImageServer** | 2.5 ft cell, EPSG 3754, Float32; no date in metadata (OSIP I is the 2006-era program) | `https://maps.ohio.gov/image/rest/services/OSIPI_DEM/ImageServer` | No license text | VERIFIED (metadata) – older than 3DEP 2019; prefer 3DEP |
| **OGRIP geodata download** | 1M LiDAR files (OSIP), 3DEP elevation tiles, orthoimagery GeoTIFF tiles (6in, 3in, 1–1.5in 4-band) and county mosaics | https://gis1.oit.ohio.gov/geodatadownload/ | "as is", informational, at user's own risk; no explicit open license | VERIFIED (doc) |
| **Auditor 2-ft contours** | Derived from March 2019 LiDAR | Auditor FTP shapefile | Auditor disclaimer | VERIFIED (doc) |
| **Ohio statewide imagery cache** | Web Mercator tile cache, LOD to ~1.9 cm/px; layers Boundary/Footprint/Image; **no year stated** in service metadata | `https://maps.ohio.gov/image/rest/services/osip_most_current_cache/MapServer` | No copyright text | VERIFIED (metadata) |
| **Google Photorealistic 3D Tiles** (Map Tiles API) | Photogrammetry mesh | API key, billed; https://developers.google.com/maps/documentation/tile/policies | **Restrictive** (see below) | VERIFIED (policy doc); Columbus coverage NOT verified |

**Google 3D Tiles terms that matter for a commercial multi-firm product** (from the policies page):
- No pre-fetching, indexing, storing or caching except under limited conditions. `Cache-Control` headers must be honoured.
- "Non-visualization uses" are prohibited, including geodata extraction or resale, offline use, and image analysis or object detection.
- You may overlay your own 3D objects, but they must not be "extracted, traced, or otherwise derived" from the tiles. **The tool cannot measure neighbour heights from Google tiles and report them as facts.** They are backdrop only.
- The Google logo and the aggregated per-tile copyright strings must be displayed without being obscured.
- In a hybrid scene, the UI must state which part comes from Google.
- Through Cesium ion, Google data cannot be combined with a non-Google map (per Cesium's content usage guide: https://cesium.com/learn/ion/content-usage-and-attribution-guide/).
- Commercial SaaS licensing is governed by the Google Maps Platform agreement. Have counsel review it.

**Recommendation for the 3D view:**
- Use the 3DEP 2019 QL0 bare-earth DEM or point cloud (public domain) for terrain.
- Extrude neighbours from the Franklin County footprints using Base_Elev and Roof_Elev.
- Optionally add the OSIP orthoimagery as ground drape.
- Treat Google 3D Tiles as an optional visual backdrop only, never as a source of facts.

---

## 6. Other parcel overlays

| Source | Endpoint | Result / facts | License / access | Scope |
|---|---|---|---|---|
| **FEMA NFHL flood zones** | `https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query?geometry=-82.9993,39.9612&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=FLD_ZONE,ZONE_SUBTY,SFHA_TF,STATIC_BFE,DFIRM_ID&returnGeometry=false&f=json` | **VERIFIED (live)**: FLD_ZONE `X`, "AREA OF MINIMAL FLOOD HAZARD", SFHA_TF `F`, DFIRM_ID `39049C` | Public, no key | National |
| **USFWS NWI wetlands** | `https://fwspublicservices.wim.usgs.gov/wetlandsmapservice/rest/services/Wetlands/MapServer/0` | VERIFIED (schema): polygon layer, fields ATTRIBUTE, WETLAND_TYPE, ACRES; code table layer 1; max 500 records; JSON/geoJSON | Public | National (not point-queried) |
| **USDA SSURGO via Soil Data Access** | `https://SDMDataAccess.sc.egov.usda.gov/Tabular/post.rest` | VERIFIED (doc): POST only, SQL query, JSON/XML output, max 100,000 rows; **not live-tested** (POST not possible from my tools) | Public; no terms stated | National |
| **Columbus zoning (zoning-adjacent test)** | `https://maps2.columbus.gov/arcgis/rest/services/Schemas/BuildingZoning/MapServer/4/query?geometry=-82.9993,39.9612&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json` | **VERIFIED (live)**: CLASSIFICATION `DD`, "Downtown District", HEIGHT_DISTRICT `H-UNLTD`, ORD_NO `1532-2013`, ZONING_STATUS PASSED, effective date 2013-08-14 (epoch 1376452800000) | Public | Columbus only |
| Same service, other layers | layers 0 Special Parking Areas, 1 BZA Zoning Variances, 2 Council Zoning Variances, 3 Graphics Code Variances, 5 Building Permits, 20 Proposed Zoning Actions, 22 Site Engineering Permits, 23 Code Enforcement Cases, 25 Airport Noise Levels | VERIFIED (layer list) | Public | Columbus |
| **Right-of-way** | Auditor Parcel_Features layer 6 "Right of Way" (polygons) | VERIFIED (layer exists); street width must be measured from geometry. There is no width attribute, so this is a computed value and should be labelled as such | Auditor disclaimer | Franklin Co. |
| **Easements** | Auditor Parcel_Features layer 3 "Easements" (**points only**) | VERIFIED (layer exists); exact easement extent requires recorded plat or instrument (human) | Auditor disclaimer | Franklin Co. |
| **Utilities (water/sanitary/storm)** | No public Columbus utility network service found. Columbus "Interactive Maps" page lists the open data portal, maps.columbus.gov and maps2.columbus.gov, with no utility maps; GIS contact ColumbusGIS@columbus.gov | NOT FOUND publicly; `gis.columbus.gov/.../LucityDPS_Redline` exists in search results but was not opened | Treat as human request / Ohio811 | — |
| **Aerial imagery** | OSIP statewide cache (above); maps.columbus.gov imagery services (not opened) | — | — | Ohio |

---

## 7. National reuse vs Columbus-only

**Reusable nationally:**
- Census geocoder
- USGS 3DEP (DEM, LiDAR, EPQS point elevation)
- FEMA NFHL
- USFWS NWI
- USDA SSURGO/SDA
- Microsoft, Overture and OSM footprints
- Cesium OSM Buildings
- Google 3D Tiles (with its restrictions)

**Ohio only:**
- OGRIP LBRS locator
- Statewide LBRS address points
- Statewide parcels
- OSIP imagery and LiDAR downloads

**Franklin County / Columbus only:**
- Auditor parcel layer and CAMA CSVs
- Auditor footprints with heights
- Auditor ROW and easement points
- Auditor contours
- Recorder
- Columbus zoning, variances and KeyLayers

**Architecture implication:** build a per-jurisdiction "adapter" for parcel, assessor, zoning and footprint-height data. Most US counties publish an Esri REST parcel layer, but schemas differ. Keep national layers (flood, wetlands, soils, terrain) as shared services. National parcel aggregators (for example Regrid) were **not researched or verified** here.

## 8. Things needing a human in the loop
- Recorder documents (deeds, plats, easement instruments): the robots.txt disallows automation and the documents are scanned images.
- Exact easement geometry and utility locations.
- Utility data requests to the City.
- Verification of Auditor data. The Auditor's own disclaimer tells users to consult the primary source.
- Interpreting the parcel `STATEDAREA` units, which looked inconsistent on the test parcel.
