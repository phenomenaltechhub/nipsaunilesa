# Public Campus Navigator — Stage 1 static data connection

Local development branch only. No push, merge, backend or deployment is performed.

Run `npm ci` if dependencies are absent, `npm run build` and `npm run check:export`. This Next.js static export remains independent from Editorial. The existing Leaflet map, directory styling, categories, filters, source panels and all website pages are preserved. Runtime approved data is fetched from `/campus-navigator/data/locations.v1.json` with bounded parsing, a timeout, schema/source/coordinate validation, loading/error/retry feedback, and fallback to existing candidate directory notes. Map loading still requires the user's explicit action before contacting OpenStreetMap; geolocation and walking routes remain disabled.

No verified records, campus coordinates or photographs were available in the starting repository. The shipped approved feed is deliberately empty, with the existing two candidate directory notes preserved and clearly unverified. Test screenshots of a marker use a synthetic fixture intercepted by the browser test, never a campus data file.

## Update content without page-source changes

1. In Editorial, save/review/approve records and download the approved ZIP.
2. Extract it into a temporary folder and inspect the records, evidence, contacts and authorized photo rights. Checksums are integrity checks, not proof of factual truth.
3. Run from this website checkout:

```sh
node scripts/import-campus-data.mjs /absolute/path/to/extracted-export
node scripts/import-campus-data.mjs /absolute/path/to/extracted-export --apply
npm run build
npm run check:export
```

The first command is read-only. `--apply` changes this checkout's static feed and referenced photos only, after verifying all manifest hashes/schema. It never pushes or deploys. The feed goes to `public/campus-navigator/data/locations.v1.json`; public photos go to `public/campus-navigator/photos/<location-id>/<photo-id>.<ext>`. No private Editorial file library or unrelated media is read. Removed records disappear from the feed; unused older photos are not deleted automatically and must be reviewed separately if withdrawal is required. Obtain owner approval through the normal publishing workflow before distributing changes. A static build/release is still required; local approval does not update the live site.

Selected destinations have shareable `#location=<id>` links. Search includes aliases/service, and approved panels include facilities, contact details and opening hours. Mappable records retain precise source provenance. User location, verified route calculations, entrance selection, advanced offline navigation and physical-device/final production checks remain Stage 2 (`STAGE_2.md`).

## Tests and restoration

`npm test` runs the repository unit test files. To see every individual unit assertion with the available Node runtime, run `node tests/ad-url-safety.test.mjs`, `node tests/campus-navigator.test.mjs`, and `node tests/campus-editorial.test.mjs`. `node scripts/campus-navigator-browser-smoke.mjs` uses independently available Playwright/Chromium for the existing desktop/mobile regressions. Editorial's `tests/campus-browser.py` exercises the real approved export in this static site, map markers with a synthetic fixture, tile errors, malformed data and accessibility. See the backup's final test report for counts and evidence.

Restore source from the Git bundle (`git clone nipsaunilesa.bundle nipsaunilesa`) or source archive, install locked dependencies if absent and build. No browser records/credentials/private documents are included. Revert static data locally using an earlier Git commit or validated export; do not change public hosting without approval. The shared module checksum in `contract.sha256` is tested independently, so neither repository requires the other for unit tests or builds. `DATA_FORMAT.md` is the versioned contract documentation.

For cross-project browser review, run `npm run build` then `npm run preview:static` in the website checkout (port 4174), and `npm run dev` in Editorial (port 4173). The preview is a local static file server, not a production backend. An approved export with zero records is valid for withdrawing all approved records; candidate research notes from the original website remain clearly unverified.
