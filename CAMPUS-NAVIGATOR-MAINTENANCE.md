# Campus Navigator maintenance

The Campus Navigator is updated by editing files in VS Code. It has no admin dashboard or backend.

## Folder paths

- `public/images/buildings/`: building photographs.
- `public/images/faculties/`: faculty photographs.
- `public/images/facilities/`: library, laboratory, lecture-hall and other facility photographs.
- `public/images/landmarks/`: campus landmark photographs.
- `public/images/campus-placeholder.svg`: existing fallback image for missing photographs.
- `public/data/academic-directory.json`: university, faculty, department and institution records.
- `public/data/faculties.json`: faculty directory records.
- `public/data/departments.json`: department records and faculty/programme references.
- `public/data/programmes.json`: programme records.
- `public/data/facilities.json`: facility directory records.
- `public/data/locations.json`: physical-location data and record references.
- `public/data/sources.json`: source metadata and verification evidence.
- `public/data/geography/campus-boundaries.geojson`: verified campus boundary GeoJSON.
- `public/data/geography/pathways.geojson`: verified campus pathway GeoJSON.

The app first loads these public JSON files in the browser and retains the TypeScript fallback data if a fetch or validation fails.

## Images

Accepted formats are JPG, JPEG, PNG, WebP and AVIF. Use lowercase, descriptive, hyphenated filenames, for example `department-of-pharmacology-building.jpg` or `central-library.webp`. Do not include spaces or query strings.

To add or replace a photograph:

1. Place or replace the file in the matching folder under `public/images/`.
2. Set the record's `photographs` entry `src` to the public web path, for example `/images/buildings/department-of-pharmacology-building.jpg`.
3. Provide `alt`, `credit`, `license` and `sourceId`. The source must have `"access": "reviewed"` and evidence.

The first photograph in a record is displayed as the profile image. If the file is missing or fails to load, the interface displays `public/images/campus-placeholder.svg`.

## Academic records

Edit `public/data/academic-directory.json`. Each record requires:

- `id`: lowercase, hyphen-separated unique ID.
- `name`
- `category`: `University`, `Faculty`, `Department`, `Student service`, or `Campus facility`.
- `kind`: `institutional-entity` or `physical-destination`.
- `verification`: `verified` or `candidate`.
- `description`
- `faculty` and `department`: string or `null`
- `sourceIds`: at least one ID from `sources.json`
- `position`: a verified position object or `null`
- `photographs`: path/credit/license metadata
- `landmarks`: verified landmark names and source IDs
- `accessibility`: verified text or `null`

Update `faculties.json`, `departments.json`, `programmes.json` and `facilities.json` for the corresponding structured directory sections. Link records with stable IDs and the relevant `recordId`, `facultyId`, `departmentId` or `programmeIds` fields.

Do not mark a record or position verified merely because it is plausible. A reviewed source and evidence are required.

## Physical locations and coordinates

Add new buildings or destinations to `public/data/locations.json`, using the destination record ID as `recordId`. A location entry requires a `name`, `recordId`, `category`, `position`, and `accessibility`. The `position` object requires:

- `latitude`: decimal degrees between -90 and 90.
- `longitude`: decimal degrees between -180 and 180.
- `precision`: `building` or `entrance` for a mappable location.
- `sourceIds`: IDs from reviewed geographic sources.
- `independentlyVerified`: `true` only after independent verification.
- `verifiedOn`: ISO `YYYY-MM-DD`.
- `usableForDirections`: whether Google Maps directions may link to this point.

Enter coordinates only from verified building entrances or surveyed positions. Do not copy a university-centre pin or approximate address into this field. Update the matching academic record's `position` or add the location through the data-loading integration rather than duplicating coordinates in components.

## GeoJSON

Edit `public/data/geography/campus-boundaries.geojson` and `pathways.geojson` as GeoJSON `FeatureCollection` objects. Keep features absent until the geometry is independently verified; no campus boundary or route is currently claimed. Use WGS84 longitude/latitude coordinates and unique feature properties for names and source IDs.

## Adding another faculty or academic entry

1. Confirm the faculty and programme against the official University of Ilesa academic structure.
2. Add a stable record in `public/data/faculties.json` with its `id`, `name`, `recordId` and `programmeIds`.
3. Add the matching faculty record to `public/data/academic-directory.json`. Use category `Faculty`, set `faculty` to the same name, and add the reviewed official source ID.
4. Add each officially listed programme to `public/data/programmes.json` with a stable ID, faculty ID, degree and optional `options`.
5. Add a matching Department record to `public/data/academic-directory.json`. Set `category: "Department"`, set `department` to the department name, and use the faculty name in `faculty`.
6. Preserve qualifications in `qualification` and preserve Science Laboratory Technology-style selections in `programmeOptions`; do not split options into separate Department records.
7. Do not add 2026/2027-only additions or unlisted programmes until they are present in the applicable official academic structure.
7. Keep the record, faculty, department and programme IDs synchronized. Do not create duplicate programme or department records.
8. Leave `position`, `photographs`, `landmarks` and `accessibility` empty until independently verified.
