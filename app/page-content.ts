import data from '../content/editorial-pages.json';
import {validateCollection,type PageDocument} from '../shared/page-core.mjs';
if(data.schema!=='nipsa-site-content/v1'||!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('Unsupported website page data.');
const pages:PageDocument[]=validateCollection(data.pages,{publicOnly:true});
export function approvedPage(path:string){return pages.find(p=>p.path===path&&(!p.scheduledFor||Date.parse(p.scheduledFor)<=Date.now()));}
