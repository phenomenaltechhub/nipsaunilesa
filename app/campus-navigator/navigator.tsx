"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import CampusMap from "./campus-map";
import { campusRecords, campusSources, type CampusRecord, type Source } from "./data";
import { campusCategoryOptions, departmentsForFaculty, emptyFilters, facultyForDepartment, filterCampusRecords, getDirectionsUrl, hasSearchCriteria, isMappable, missingPositionMessage, safeSourceUrl, validateCampusData } from "./model";
import styles from "./navigator.module.css";

const issues = validateCampusData(campusRecords, campusSources);
if (issues.length) throw new Error(`Campus data validation failed: ${issues.join("; ")}`);

function RecordImage({ record }: { record: CampusRecord }) {
  const [failed, setFailed] = useState(false);
  const photograph = record.photographs[0];
  if (!photograph || failed) {
    return (
      <>
        <Image src="/images/campus-placeholder.svg" alt={`No verified photograph available for ${record.name}`} fill sizes="(max-width: 760px) 100vw, 350px" />
        <p>{photograph ? "Photograph unavailable" : "Photograph awaiting verification"}</p>
      </>
    );
  }
  return <Image src={photograph.src} alt={photograph.alt} fill sizes="(max-width: 760px) 100vw, 350px" onError={() => setFailed(true)} />;
}

function RecordDetails({ record, sources }: { record: CampusRecord; sources: Source[] }) {
  const mapped = isMappable(record, sources);
  const directions = getDirectionsUrl(record, sources);
  return (
    <section className={styles.details} aria-labelledby="destination-details-heading">
      <div className={styles.detailVisual}>
        <RecordImage record={record} />
      </div>
      {record.photographs[0] && <small>{record.photographs[0].credit} · {record.photographs[0].license}</small>}
      <div className={styles.detailBody}>
        <span className={styles.eyebrow}>SELECTED DIRECTORY RECORD</span>
        <h2 id="destination-details-heading" tabIndex={-1}>{record.name}</h2>
        <div className={styles.badges}><span>{record.category}</span><span>{record.verification === "verified" ? "Verified record" : "Candidate · source review pending"}</span></div>
        <p>{record.description}</p>
        <div className={styles.positionNote}>{mapped && record.position ? <><strong>Verified physical position</strong><p>{record.position.latitude}, {record.position.longitude}</p></> : <><strong>{missingPositionMessage}</strong><p>No precise marker or directions are available for this record.</p></>}</div>
        <dl className={styles.facts}>
          <div><dt>Faculty</dt><dd>{record.faculty ?? "Not yet verified"}</dd></div>
          <div><dt>Department</dt><dd>{record.category === "Department" ? (record.department ?? record.name) : (record.department ?? "Not applicable or not yet verified")}</dd></div>
          {record.category === "Department" && <div><dt>Qualification</dt><dd>{record.qualification ?? "Awaiting verification"}</dd></div>}
          {record.category === "Department" && record.programmeOptions?.length && <div><dt>Programme options</dt><dd>{record.programmeOptions.join(", ")}</dd></div>}
          <div><dt>Nearby landmarks</dt><dd>{record.landmarks.length ? record.landmarks.map(item => item.name).join(", ") : "Awaiting verification"}</dd></div>
          <div><dt>Accessibility</dt><dd>{record.accessibility ?? "Information not yet verified"}</dd></div>
        </dl>
        {directions && <a className={styles.primaryButton} href={directions} target="_blank" rel="noopener noreferrer">External directions ↗</a>}
        <h3 className={styles.sourceTitle}>Sources &amp; verification</h3>
        <ul className={styles.sources}>
          {record.sourceIds.map(id => {
            const source = sources.find(item => item.id === id);
            const url = source && safeSourceUrl(source.url);
            return source && url ? <li key={id}><a href={url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a><small>{source.access === "reviewed" ? "Source reviewed" : source.access === "blocked" ? "Access blocked; review pending" : "Existing website repository; not independent verification"} · checked {source.lastChecked}</small></li> : null;
          })}
        </ul>
      </div>
    </section>
  );
}

export default function Navigator() {
  const [records, setRecords] = useState<CampusRecord[]>(campusRecords);
  const [sources, setSources] = useState<Source[]>(campusSources);
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/data/academic-directory.json").then(response => response.ok ? response.json() : Promise.reject(new Error("Academic directory unavailable"))),
      fetch("/data/sources.json").then(response => response.ok ? response.json() : Promise.reject(new Error("Sources unavailable"))),
      fetch("/data/locations.json").then(response => response.ok ? response.json() : Promise.reject(new Error("Locations unavailable"))),
    ])
      .then(([directory, sourceData, locationData]) => {
        if (cancelled) return;
        if (!Array.isArray(directory) || !Array.isArray(sourceData) || !Array.isArray(locationData)) throw new Error("Campus data has an invalid shape");
        const locations = locationData as Array<{ recordId: string; position?: CampusRecord["position"]; accessibility?: string | null; landmarks?: CampusRecord["landmarks"]; photographs?: CampusRecord["photographs"] }>;
        const merged = (directory as CampusRecord[]).map(record => {
          const location = locations.find(item => item.recordId === record.id);
          return location ? {
            ...record,
            position: location.position ?? record.position,
            accessibility: location.accessibility ?? record.accessibility,
            landmarks: location.landmarks ?? record.landmarks,
            photographs: location.photographs ?? record.photographs,
          } : record;
        });
        const issues = validateCampusData(merged, sourceData as Source[]);
        if (issues.length) throw new Error(issues.join("; "));
        setRecords(merged);
        setSources(sourceData as Source[]);
      })
      .catch(() => {
        if (!cancelled) {
          setRecords(campusRecords);
          setSources(campusSources);
        }
      });
    return () => { cancelled = true; };
  }, []);
  const filteredRecords = useMemo(() => hasSearched && hasSearchCriteria(appliedFilters)
    ? filterCampusRecords(records, appliedFilters)
    : [], [records, appliedFilters, hasSearched]);
  const activeId = filteredRecords.some(record => record.id === selectedId) ? selectedId : null;
  const selected = filteredRecords.find(record => record.id === activeId);
  const mapped = useMemo(() => filteredRecords.filter(record => isMappable(record, sources)), [filteredRecords, sources]);
  const hasMappedDestinations = records.some(record => isMappable(record, sources));
  const onBrowseDirectory = useCallback(() => {
    setView("list");
    window.requestAnimationFrame(() => document.getElementById("campus-directory-search")?.focus());
  }, []);
  const onSelect = useCallback((id: string) => setSelectedId(id), []);
  const faculties = [...new Set(records.flatMap(record => record.faculty ? [record.faculty] : []))];
  const departments = filters.faculty === "All faculties"
    ? [...new Set(records.flatMap(record => record.category === "Department" && record.department ? [record.department] : []))]
    : departmentsForFaculty(records, filters.faculty);
  const submitSearch = useCallback(() => {
    setAppliedFilters(filters);
    setHasSearched(true);
    setSelectedId(null);
  }, [filters]);
  const resetSearch = useCallback(() => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setHasSearched(false);
    setSelectedId(null);
  }, []);
  const applyFaculty = useCallback((faculty: string) => {
    setFilters(current => {
      const departmentAllowed = faculty === "All faculties" || !current.department || current.department === "All departments" ||
        departmentsForFaculty(records, faculty).includes(current.department);
      const next = { ...current, faculty, department: departmentAllowed ? current.department : "All departments" };
      return next;
    });
    setHasSearched(false);
    setAppliedFilters(emptyFilters);
    setSelectedId(null);
  }, [records]);
  const applyDepartment = useCallback((department: string) => {
    setFilters(current => {
      const faculty = department === "All departments" ? current.faculty : facultyForDepartment(records, department);
      const next = { ...current, faculty: faculty ?? "All faculties", department };
      return next;
    });
    setHasSearched(false);
    setAppliedFilters(emptyFilters);
    setSelectedId(null);
  }, [records]);

  return (
    <>
      <div className={styles.researchNote}><p>Campus Navigator is currently a preview. More information will be added as details are confirmed.</p></div>
      <div className={styles.mobileTabs} role="group" aria-label="Navigator view">
        <button aria-pressed={view === "list"} onClick={() => setView("list")}>Directory</button>
        <button aria-pressed={view === "map"} onClick={() => setView("map")}>Map</button>
      </div>
      <div className={`${styles.workspace} ${!hasMappedDestinations ? styles.directoryFirst : ""}`}>
        <section className={`${styles.directory} ${view === "map" ? styles.mobileHidden : ""}`} aria-labelledby="directory-heading">
          <div className={styles.directoryHead}><span className={styles.eyebrow}>FIND YOUR STARTING POINT</span><h2 id="directory-heading">University directory</h2></div>
          <form className={styles.filters} onSubmit={event => { event.preventDefault(); submitSearch(); }}>
            <label className={styles.searchLabel}>Search the directory
              <span className={styles.searchRow}>
                <input id="campus-directory-search" type="search" placeholder="Search names or departments…" value={filters.query} onChange={event => { setFilters(current => ({ ...current, query: event.target.value })); setHasSearched(false); setAppliedFilters(emptyFilters); setSelectedId(null); }} />
                <button type="submit" className={styles.searchButton}>Search</button>
              </span>
            </label>
            <label>Category<select aria-label="Category" value={filters.category} onChange={event => {
              const next = { ...filters, category: event.target.value };
              setFilters(next); setAppliedFilters(emptyFilters); setHasSearched(false); setSelectedId(null);
            }}><option value="All categories">All categories</option>{campusCategoryOptions.map(category => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label>
            <label>Verification<select aria-label="Verification" value={filters.verification} onChange={event => {
              const next = { ...filters, verification: event.target.value };
              setFilters(next); setAppliedFilters(emptyFilters); setHasSearched(false); setSelectedId(null);
            }}><option>All records</option><option>Verified records</option><option>Candidates awaiting review</option></select></label>
            <div className={styles.filterPair}>
              <label>Faculty<select aria-label="Faculty" disabled={!faculties.length} value={filters.faculty} onChange={event => applyFaculty(event.target.value)}><option>All faculties</option>{faculties.map(faculty => <option key={faculty}>{faculty}</option>)}</select></label>
              <label>Department<select aria-label="Department" value={filters.department} onChange={event => applyDepartment(event.target.value)}><option>All departments</option>{departments.map(department => <option key={department}>{department}</option>)}</select></label>
            </div>
            {!faculties.length && <small>Faculty associations await official-source verification.</small>}
          </form>
          {hasSearched && <>
            <div className={styles.resultsHeading}><p role="status">{filteredRecords.length} {filteredRecords.length === 1 ? "record" : "records"} · {mapped.length} mapped</p><button className={styles.textButton} onClick={resetSearch}>Reset filters</button></div>
            <ul className={styles.recordList} aria-label="Directory records">
              {filteredRecords.map(record => <li key={record.id}><button aria-pressed={activeId === record.id} aria-controls="navigator-details" className={styles.recordCard} onClick={() => onSelect(record.id)}><span className={styles.recordIcon} aria-hidden="true">{record.category === "University" ? "⌂" : "▤"}</span><span><small>{record.category}</small><strong>{record.name}</strong><span>{record.verification === "candidate" ? "Candidate · source review pending" : isMappable(record, sources) ? "Verified map position" : "Verified institution · position pending"}</span></span><span aria-hidden="true">↗</span></button></li>)}
            </ul>
            {!filteredRecords.length && <div className={styles.empty}>
              <h3>{filters.category !== "All categories" ? "No locations in this category have been added yet." : "No matching records"}</h3>
              <p>{filters.category !== "All categories" ? "Choose another category or reset the filters." : "Try another name or reset the filters."}</p>
              <button className={styles.primaryButton} onClick={resetSearch}>Clear filters</button>
            </div>}
          </>}
        </section>
        {hasSearched && <>
          <div className={`${styles.mapColumn} ${view === "list" ? styles.mobileHidden : ""}`}><CampusMap records={mapped} selectedId={activeId} onSelect={onSelect} onBrowseDirectory={onBrowseDirectory} /></div>
          <div id="navigator-details" className={styles.detailColumn}>{selected ? <RecordDetails record={selected} sources={sources} /> : null}</div>
        </>}
      </div>
    </>
  );
}
