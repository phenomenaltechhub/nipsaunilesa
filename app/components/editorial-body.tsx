import Image from "next/image";
import EditorialVideo from "./editorial-video";
import type {ReactNode} from 'react';
import Link from 'next/link';
import {approvedPage} from '../page-content';
import './editorial-body.css';
export default function EditorialBody({path,children}:{path:string;children:ReactNode}){
 const page=approvedPage(path);if(!page)return <>{children}</>;
 return <article className="editorial-page" data-page-revision={page.revision} aria-label={page.title}>{page.sections.filter(s=>s.visible).map(s=><section key={s.id} id={s.id} className={`editorial-section editorial-${s.theme} editorial-${s.layout}`}>
 {s.heading&&(s.type==='hero'?<h1>{s.heading}</h1>:<h2>{s.heading}</h2>)}{s.text.split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}
 <div className="editorial-grid">{s.cards.map((c,i)=><article key={i}><h3>{c.heading}</h3><p>{c.text}</p>{c.link&&<Link href={c.link.href}>{c.link.label}</Link>}</article>)}
 {s.images.map((p,i)=><figure key={i}><Image width={1200} height={800} src={p.src} alt={p.alt} loading="lazy"/><figcaption>{p.credit} · {p.licence}</figcaption></figure>)}
 {s.people.map(p=><article key={p.id} className="homepage-executive-profile">{p.image&&<span className="homepage-executive-portrait mint"><Image width={480} height={640} src={p.image} alt={p.alt} loading="lazy"/></span>}<h3 className="homepage-executive-name">{p.name}</h3><strong className="homepage-executive-role">{p.office}</strong><p>{p.intro}</p><dl className="homepage-executive-meta"><div><dt>Assumed office</dt><dd>{p.assumedOffice||'Not supplied'}</dd></div><div><dt>Tenure</dt><dd>{p.tenure||'Not supplied'}</dd></div></dl>{p.email&&<a href={`mailto:${p.email}`}>{p.email}</a>}<details><summary>Profile and responsibilities</summary><p>{p.biography}</p><ul>{p.responsibilities.map((x,i)=><li key={i}>{x}</li>)}</ul></details></article>)}
 {s.contacts.filter(c=>c.visible&&c.approved&&(!c.reviewOn||c.reviewOn>=new Date().toISOString().slice(0,10))).map((c,i)=><article key={i}><h3>{c.name}</h3><p>{c.purpose}</p>{c.email&&<a href={`mailto:${c.email}`}>{c.email}</a>}<p>{c.phone}</p><p>{c.hours} · {c.location}</p></article>)}</div>
 {s.video&&(s.video.src.startsWith('https:')?<EditorialVideo src={s.video.src} title={s.heading||"approved video"}/>:<video controls preload="none" poster={s.video.poster} aria-label={s.heading||'Editorial video'}><source src={s.video.src}/>{s.video.captions&&<track kind="captions" src={s.video.captions} srcLang="en" label="English" default/>}</video>)}
 {s.video&&<details><summary>Video transcript and attribution</summary><p>{s.video.transcript}</p><p>{s.video.credit}</p></details>}
 <nav className="editorial-links" aria-label={s.heading?s.heading+' links':'Section links'}>{s.links.map((l,i)=><Link key={i} href={l.href}>{l.label}</Link>)}</nav></section>)}</article>;
}
