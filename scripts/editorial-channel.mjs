// Verify an individual Editorial review release for an isolated website checkout.
// The signing key is supplied by the operator through an independent trust channel.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,createPublicKey,verify,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogue = path.join(repo,'content/editorial-records.json');
const blobRoot = path.join(repo,'content/editorial-derivatives');
const hash = value => createHash('sha256').update(value).digest('hex');
const types = {'image/webp':'webp','text/vtt':'vtt','video/mp4':'mp4'};
const modules = {
  Announcement:['date','office'], 'Official Notice':['reference','office'], Article:[],
  Event:['date','venue','registration'], 'Academic Resource':['resourceUrl'], Opportunity:['source','eligibility'],
  'Gallery Album':[], 'Student Advertisement':['businessName','tier','differentiator','contactHref','homepageNotification'],
  'Website Tour':['embed','transcript']
};
const common = ['title','summary','body','category','credit','seoTitle','seoDescription','expiry'];
function check(value,message) { if (!value) throw Error(message); }
function exact(object,keys) {
  check(object && typeof object==='object' && !Array.isArray(object) &&
    Object.keys(object).every(k=>keys.includes(k)) && keys.every(k=>Object.hasOwn(object,k)), 'Unexpected release fields.');
}
function bytes(value,max) {
  check(typeof value==='string' && value.length<=4*Math.ceil(max/3) && value.length%4===0 && !/[^A-Za-z0-9+/=]/.test(value),'Invalid encoded payload.');
  const b=Buffer.from(value,'base64');check(b.toString('base64')===value && b.length<=max,'Invalid byte encoding.');return b;
}
function date(value) {
  check(/^\d{4}-\d\d-\d\d$/.test(value) && new Date(value+'T00:00:00Z').toISOString().startsWith(value+'T'),'Invalid date.');
}
export function inspect(envelope,pem) {
  exact(envelope,['payload','signature']);const raw=bytes(envelope.payload,46*1024*1024), key=createPublicKey(pem);
  check(key.asymmetricKeyType==='ed25519' && verify(null,raw,key,bytes(envelope.signature,64)),'Untrusted Editorial signature.');
  const r=JSON.parse(raw),stage=r.action==='stage';
  exact(r,['schema','channel','action','kind','id','revision','preparedAt',...(stage?['content','media']:[])]);
  check(r.schema==='nipsa-editorial-review/v1' && r.channel==='local-review' && ['stage','withdraw'].includes(r.action) &&
    typeof r.id==='string' && /^[a-f0-9]{32}$/.test(r.id) && Number.isSafeInteger(r.revision) && r.revision>0 &&
    Number.isSafeInteger(r.preparedAt) && r.preparedAt>0 && r.preparedAt<=Date.now()/1000+60 && Object.hasOwn(modules,r.kind),'Invalid release identity.');
  const blobs=[];
  if(stage){
    exact(r.content,[...common,...modules[r.kind]]);
    for(const [k,v] of Object.entries(r.content)){
      check(typeof v==='string' && v.length<=20000 && !/[\x00-\x08\x0b-\x1f\x7f]/.test(v),'Invalid public text.');
      if(v && ['resourceUrl','source','registration','contactHref'].includes(k)){
        const u=new URL(v);
        check((u.protocol==='https:' && v.startsWith('https://') && !u.password && !u.username && !u.port && !/[\s\\]/.test(v)) ||
              (k==='contactHref' && /^(?:tel:\+?[\d ().-]{3,29}|mailto:[\w.+-]+@[\w.-]+\.[a-z]{2,})$/i.test(v)),'Invalid public destination.');
      }
      if(v && k==='embed')check(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/.test(v),'Unapproved video provider.');
      if(v && ['expiry','date'].includes(k))date(v);
    }
    check(r.content.title && r.content.credit && r.content.summary && r.content.body && r.content.seoTitle && r.content.seoDescription.length>=30,'Incomplete reviewed content.');
    // Preserve signed revision ordering even when an item expires. The build omits expired records and their assets.
    check(Array.isArray(r.media) && r.media.length<=12,'Invalid asset list.');
    r.media=r.media.map(m=>{
      exact(m,['mime','sha256','alt','credit','data']);
      check(Object.hasOwn(types,m.mime) && /^[a-f0-9]{64}$/.test(m.sha256) && typeof m.alt==='string' && m.alt.length>0 && m.alt.length<=500 &&
        typeof m.credit==='string' && m.credit.length>0 && m.credit.length<=250,'Invalid asset metadata.');
      const b=bytes(m.data,24*1024*1024);
      check(hash(b)===m.sha256,'Asset checksum mismatch.');
      check(m.mime==='image/webp' ? b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP' :
        r.kind==='Website Tour' && (m.mime==='video/mp4' ? b.toString('ascii',4,8)==='ftyp' : b.toString('utf8').startsWith('WEBVTT\n\n')),'Invalid asset type.');
      const filename=m.sha256+'.'+types[m.mime];blobs.push({filename,b});
      return {src:(r.kind==='Student Advertisement'?'/ads/':'/editorial-assets/')+filename,mime:m.mime,alt:m.alt,credit:m.credit};
    });
    if(r.kind==='Student Advertisement')check(r.media.length && ['basic','premium','premium-plus'].includes(r.content.tier) && r.content.expiry,'Incomplete advertisement.');
  }
  if(stage && r.content.expiry && r.content.expiry<new Date().toISOString().slice(0,10)){
    delete r.content;delete r.media;r.action='withdraw';blobs.length=0;
  }
  return {record:{...r,digest:hash(raw)},blobs};
}
async function importFile(file,pub,apply) {
  check((await fs.stat(file)).size<=64*1024*1024,'Release exceeds 64 MiB.');
  const {record,blobs}=inspect(JSON.parse(await fs.readFile(file)),await fs.readFile(pub));
  if(apply){
    const branch=execFileSync('git',['branch','--show-current'],{cwd:repo,encoding:'utf8'}).trim();
    check(/^(editorial|review)\//.test(branch),'Apply in an editorial/ or review/ development branch.');
  }
  const lock=apply?await fs.open(catalogue+'.lock','wx'):null;
  try{
    const data=JSON.parse(await fs.readFile(catalogue)),old=data.records.find(r=>r.id===record.id);
    check(!old || old.kind===record.kind && (old.revision<record.revision || old.digest===record.digest),'Release conflict or stale revision.');
    if(old?.digest===record.digest && old.action===record.action) return;
    if(record.kind==='Website Tour' && record.action==='stage')check(!data.records.some(r=>r.kind===record.kind && r.action==='stage' && r.id!==record.id),'Revise or withdraw the existing Website Tour.');
    if(!apply)return;
    await fs.mkdir(blobRoot,{recursive:true});
    check(await fs.realpath(blobRoot)===blobRoot,'Unexpected derivative directory.');
    for(const {filename,b} of blobs){
      const destination=path.join(blobRoot,filename);
      try{await fs.writeFile(destination,b,{flag:'wx'});}
      catch(e){if(e.code!=='EEXIST')throw e;check(await fs.realpath(destination)===destination && hash(await fs.readFile(destination))===hash(b),'Existing asset conflict.');}
    }
    data.records=data.records.filter(r=>r.id!==record.id).concat(record);
    const temporary=catalogue+'.'+randomUUID()+'.tmp';
    try { await fs.writeFile(temporary,JSON.stringify(data,null,2)+'\n',{flag:'wx'});await fs.rename(temporary,catalogue); }
    finally { await fs.rm(temporary,{force:true}); }
  } finally {if(lock){await lock.close();await fs.unlink(catalogue+'.lock');}}
}
async function copyAssets(){
  const data=JSON.parse(await fs.readFile(catalogue)),today=new Date().toISOString().slice(0,10);
  for(const r of data.records.filter(r=>r.action==='stage'&&(!r.content.expiry||r.content.expiry>=today))){
    for(const m of r.media){
      check(/^\/(?:editorial-assets|ads)\/[a-f0-9]{64}\.(?:webp|vtt|mp4)$/.test(m.src),'Invalid asset path.');
      const name=path.basename(m.src),source=path.join(blobRoot,name);
      check(await fs.realpath(source)===source,'Private asset path mismatch.');
      const data=await fs.readFile(source);check(hash(data)===name.split('.')[0],'Derivative checksum mismatch.');
      const dest=path.join(repo,'out',m.src);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,data);
    }
  }
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [file,key,flag]=process.argv.slice(2);
  if(file==='--export-assets')await copyAssets();
  else {check(file && key && (!flag||flag==='--apply'),'Usage: node scripts/editorial-channel.mjs RELEASE TRUSTED_PUBLIC_KEY [--apply]');await importFile(file,key,flag==='--apply');console.log(flag?'Prepared local review data.':'Verified signed review release.');}
}
