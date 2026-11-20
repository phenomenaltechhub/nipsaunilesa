# Shared Campus location data v1

Canonical implementation: `campus-core.mjs`; checksum is in `contract.sha256`. Editorial has `dist/campus-core.mjs`; the public website has `shared/campus-core.mjs` plus its TypeScript declaration. Both are independent identical copies. Change the contract deliberately in both repositories with tests; routine content changes only update the static JSON/photo data.

Public envelope: `{schema:"nipsa-campus/v1",version:1,exportedAt:<ISO timestamp>,records:[...]}`. Only approved, source-verified records are accepted. Complete backup envelope: `{schema:"nipsa-campus-backup",version:1,payload:{schema,version,exportedAt,records,history},sha256:<SHA256 of canonical payload>}`. Canonical JSON recursively sorts object keys while preserving array order. Unsupported versions fail closed rather than guessing a migration. Record revision is a positive integer; IDs and normalized names must be unique. Duplicate immutable history keys are rejected.

| Field | Representation / policy |
|---|---|
| id, name, aliases | Immutable lowercase hyphen ID, public name, array of alternative names |
| category | University / Faculty / Department / Student service / Campus facility |
| kind | `institutional-entity` or `physical-destination`; a faculty name is not automatically a building |
| faculty, department, service | Strings; empty means incomplete/not supplied |
| description, facilities | Public plain text and string array |
| coordinates | `null` or `{latitude,longitude,precision,sourceIds,independentlyVerified,verifiedOn}`; finite WGS84 numbers, decimal degrees |
| entrances | Array `{id,name,latitude,longitude,accessibility,sourceIds,verifiedOn}`; verified sources and coordinates required if supplied |
| pathways | Array `{id,from,to,points,accessibility,sourceIds,verifiedOn}`; `from`/`to` refer to entrances in this record, points are `[longitude,latitude]` pairs; Stage 1 stores/validates these but never computes routes |
| landmarks, accessibility | Plain text array / text; evidence review applies to all record claims |
| photographs | Up to eight `{id,name,mime,alt,credit,licence,sourceId,authorized,data}` in local backups; public data replaces base64 `data` with scoped `path` |
| contact, openingHours | `{email,phone,url}` / plain text; contact URLs are HTTPS |
| sources | `{id,title,url,kind,reviewed,evidence,verifiedOn}`; kind is official-university/geographic-record/student-site/field-survey. Geographic verification requires at least one geographic-record source. Reviewed sources need evidence and valid dates. Field surveys may be documented through an owner-controlled HTTPS evidence reference. |
| verification | `{sourceChecked,checkedOn,checkedBy}`; valid nonfuture date and evidence owner required for approval |
| status, revision, updatedAt | draft/in-review/approved/archived, integer, ISO timestamp; editing/recovery resets approval |

Empty strings/arrays/null represent absent information; do not insert guessed campus details. Unknown record fields fail validation to prevent accidental inclusion of private fields. Public photos require an authorized rights source. All approved fields are exportable public information; internal research belongs in the independent Files library.

GeoJSON exports verified Point features only, with `[longitude,latitude]`, record ID/revision/category and coordinate-verification date. Missing positions yield no geometry. Entrances/pathways remain in the complete JSON/XLSX/CSV record; GeoJSON route geometry and routing coverage are Stage 2. CSV includes a BOM and quoted cells; formula-like strings are prefixed with a tab. XLSX uses genuine OOXML ZIP packages with explicit text cells to avoid formulas; JSON/GeoJSON preserve numeric coordinates.

Each export manifest records file paths, byte sizes and SHA-256 hashes. It covers data, spreadsheets and photograph bytes; the manifest itself and the explanatory README are not self-checksummed. Source release archives have separate SHA-256 checksums. Checksums detect corruption, not malicious replacement or source factual accuracy.
