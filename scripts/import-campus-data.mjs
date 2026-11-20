/* Local-only static-data handoff. Never builds, pushes or deploys. */
import {readFile,writeFile,mkdir,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateFeed,hash} from '../shared/campus-core.mjs';
const args=process.argv.slice(2),apply=args.includes('--apply'),folder=args.find(x=>!x.startsWith('--'));
if(!folder)throw Error('Usage: node scripts/import-campus-data.mjs EXTRACTED_EXPORT_FOLDER [--apply]. Validate first; --apply updates only this checkout.');
const root=await realpath(folder),repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const readSafe=async relative=>{if(!/^[A-Za-z0-9_./-]+$/.test(relative)||relative.split('/').includes('..')||path.isAbsolute(relative))throw Error('Unsafe manifest path.');const target=path.resolve(root,relative);const stat=await lstat(target);if(!stat.isFile()||stat.size>64*1024*1024)throw Error('Export file is not a bounded regular file.');if(stat.isSymbolicLink()||!(await realpath(target)).startsWith(root+path.sep))throw Error('Symlink or escaped export path.');return readFile(target)};
const manifest=JSON.parse(await readSafe('manifest.json'));if(manifest.schema!=='nipsa-campus/v1'||manifest.version!==1||!Array.isArray(manifest.files)||manifest.files.length>10000)throw Error('Unsupported manifest.');
const checked=new Map();let total=0;for(const f of manifest.files){if(!Number.isSafeInteger(f.bytes)||f.bytes<0||(total+=f.bytes)>64*1024*1024)throw Error('Manifest export size exceeds 64 MiB.');if(checked.has(f.path))throw Error('Duplicate manifest path.');const data=await readSafe(f.path);if(data.byteLength!==f.bytes||await hash(data)!==f.sha256)throw Error('Checksum mismatch: '+f.path);checked.set(f.path,data);}
const data=checked.get('public/locations.v1.json');if(!data)throw Error('Missing public location feed.');const feed=validateFeed(JSON.parse(data));
const allowed=new Set(['public/locations.v1.json']);for(const r of feed.records)for(const p of r.photographs){const relative='public/'+p.path.slice('/campus-navigator/'.length);if(!checked.has(relative))throw Error('Missing authorized photograph: '+relative);allowed.add(relative);}
if(apply){for(const name of [...allowed].filter(x=>x!=='public/locations.v1.json')){const target=path.join(repo,'public/campus-navigator',name.slice(7));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,checked.get(name));}const target=path.join(repo,'public/campus-navigator/data/locations.v1.json');await mkdir(path.dirname(target),{recursive:true});await writeFile(target,data);}
console.log(`${apply?'Updated local static data':'Validated export'}: ${feed.records.length} approved locations, ${allowed.size-1} authorized photographs. Owner approval remains required before deployment.`);
