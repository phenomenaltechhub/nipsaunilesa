import EditorialVideo from './editorial-video';
import {reviewed} from '../reviewed-records';
export default function ReviewedTour({children}:{children:React.ReactNode}){
  const item=reviewed('Website Tour')[0];
  if(!item)return children;
  const c=item.content,video=item.media.find(m=>m.mime==='video/mp4'),captions=item.media.find(m=>m.mime==='text/vtt'),pictures=item.media.filter(m=>m.mime==='image/webp');
  return <section className="editorial-section"><h1>Website Tour</h1><h2>{c.title}</h2><p>{c.summary}</p><p style={{whiteSpace:'pre-line'}}>{c.body}</p>
    {video&&<video controls preload="metadata" poster={pictures[0]?.src} aria-label={c.title} style={{maxWidth:'100%'}}><source src={video.src} type="video/mp4"/>{captions&&<track default kind="captions" src={captions.src} srcLang="en" label="English"/>}</video>}
    {c.embed&&<EditorialVideo src={c.embed} title={c.title}/>}
    {c.transcript&&<details><summary>Video transcript</summary><p style={{whiteSpace:'pre-line'}}>{c.transcript}</p></details>}
    {pictures.map(m=><figure key={m.src}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Preprocessed static derivative. */}
      <img src={m.src} alt={m.alt} loading="lazy" style={{maxWidth:'100%'}}/><figcaption>{m.credit}</figcaption></figure>)}<p>{c.credit}{video&&' · '+video.credit}</p></section>;
}
