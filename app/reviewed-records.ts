import catalogue from '../content/editorial-records.json';
export type ReviewedRecord = {id:string; kind:string; action:'stage'|'withdraw'; revision:number; preparedAt:number;
 content:Record<string,string>; media:{src:string;alt:string;credit:string;mime:string}[]};
export function reviewed(...kinds:string[]): ReviewedRecord[] {
  const today=new Date().toISOString().slice(0,10);
  return (catalogue.records as unknown as ReviewedRecord[]).filter(r=>r.action==='stage' && kinds.includes(r.kind) && (!r.content.expiry || r.content.expiry>=today));
}
export const reviewedSlug=(r:ReviewedRecord)=>'editorial-'+r.id;
