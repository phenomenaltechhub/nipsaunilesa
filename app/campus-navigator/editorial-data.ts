import { validateFeed, LIMITS, type LocationFeed } from '../../shared/campus-core.mjs';
import type { CampusRecord, Source } from './data';

export function adaptEditorialFeed(input: unknown): { records: CampusRecord[]; sources: Source[]; exportedAt: string } {
  const feed: LocationFeed = validateFeed(input);
  const sources: Source[] = feed.records.flatMap(record => record.sources.filter(source => source.reviewed).map(source => ({
    id: `${record.id}--${source.id}`, title: source.title, url: source.url,
    kind: source.kind === 'field-survey' ? 'geographic-record' : source.kind,
    lastChecked: source.verifiedOn, access: 'reviewed' as const, evidence: source.evidence,
  })));
  const records: CampusRecord[] = feed.records.map(record => ({
    id: record.id, name: record.name, category: record.category, kind: record.kind, verification: 'verified',
    description: record.description, aliases: record.aliases, service: record.service, facilities: record.facilities,
    contact: record.contact, openingHours: record.openingHours, revision: record.revision,
    faculty: record.faculty || null, department: record.department || null,
    sourceIds: record.sources.filter(source => source.reviewed).map(source => `${record.id}--${source.id}`),
    position: record.coordinates ? { ...record.coordinates, sourceIds: record.coordinates.sourceIds.map(id => `${record.id}--${id}`), usableForDirections: false } : null,
    photographs: record.photographs.map(photo => ({ src: photo.path, alt: photo.alt, credit: photo.credit, license: photo.licence, sourceId: `${record.id}--${photo.sourceId}` })),
    landmarks: record.landmarks.map(name => ({ name, sourceIds: record.sources.filter(source => source.reviewed).map(source => `${record.id}--${source.id}`) })),
    accessibility: record.accessibility || null,
  }));
  return {records, sources, exportedAt: feed.exportedAt};
}

export async function loadEditorialData(signal: AbortSignal) {
  const response = await fetch('/campus-navigator/data/locations.v1.json', {signal, cache: 'no-cache', credentials: 'omit'});
  if (!response.ok) throw new Error('Approved location data could not be loaded.');
  if (Number(response.headers.get('content-length')) > LIMITS.bytes) throw new Error('Location data exceeds the supported limit.');
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Location data is unavailable in this browser.');
  const chunks: Uint8Array[] = [];
  let size=0;
  try { while (true) {const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMITS.bytes)throw new Error('Location data exceeds the supported limit.');chunks.push(value);} }
  finally {await reader.cancel();}
  const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  return adaptEditorialFeed(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
}
