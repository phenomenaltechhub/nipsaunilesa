import {reviewed, reviewedSlug} from '../reviewed-records';

export default function ReviewedMedia({slug}: {slug:string}) {
  const item=reviewed('Announcement','Official Notice','Article','Event').find(r=>reviewedSlug(r)===slug);
  if(!item?.media.length)return null;
  return <section className="route-grid" aria-label="Editorial photographs">{item.media.map(m=><figure key={m.src}>
    {/* eslint-disable-next-line @next/next/no-img-element -- Static reviewed derivative. */}
    <img src={m.src} alt={m.alt} loading="lazy" style={{maxWidth:'100%',height:'auto'}}/><figcaption>{m.credit}</figcaption>
  </figure>)}</section>;
}
