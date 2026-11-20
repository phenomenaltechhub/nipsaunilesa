import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import ts from 'typescript';
import * as C from '../shared/campus-core.mjs';
const source=readFileSync(new URL('../app/campus-navigator/editorial-data.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText.replace("'../../shared/campus-core.mjs'",JSON.stringify(pathToFileURL(new URL('../shared/campus-core.mjs',import.meta.url).pathname).href));
const {adaptEditorialFeed,loadEditorialData}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const today=new Date().toISOString().slice(0,10);
function record(){return {...C.blank('synthetic-test-only'),name:'SYNTHETIC TEST ONLY',description:'Not a campus location.',sources:[{id:'test',title:'Synthetic',url:'https://example.org/test',kind:'geographic-record',reviewed:true,evidence:'Test evidence only',verifiedOn:today}],verification:{sourceChecked:true,checkedBy:'Test',checkedOn:today},status:'approved'};}
test('public static feed validates the approved-only schema without requiring source changes for future records',()=>{const feed=JSON.parse(readFileSync(new URL('../public/campus-navigator/data/locations.v1.json',import.meta.url)));C.validateFeed(feed);assert.ok(feed.records.every(r=>r.status==='approved'))});
test('Editorial approval without coordinates adapts safely with no position or directions',()=>{const r=record(),data=adaptEditorialFeed(C.feed([r]));assert.equal(data.records[0].position,null);assert.equal(data.records[0].verification,'verified');assert.equal(data.sources[0].id,r.id+'--test')});
test('verified geographic data adapts with source traceability and routes disabled',()=>{const r={...record(),coordinates:{latitude:0,longitude:0,precision:'entrance',sourceIds:['test'],independentlyVerified:true,verifiedOn:today}},data=adaptEditorialFeed(C.feed([r]));assert.equal(data.records[0].position.usableForDirections,false);assert.deepEqual(data.records[0].position.sourceIds,[r.id+'--test'])});
test('drafts, unsupported versions and malformed sources fail the public boundary',()=>{for(const change of [{records:[C.blank()]},{version:99},{records:[{...record(),sources:[]}]}])assert.throws(()=>adaptEditorialFeed({...C.feed([]),...change}))});
test('runtime loader rejects network failures, invalid JSON and oversized responses',async()=>{const original=globalThis.fetch;try{for(const response of [new Response('offline',{status:503}),new Response('not json'),new Response('{}',{headers:{'content-length':String(C.LIMITS.bytes+1)}})]){globalThis.fetch=async()=>response;await assert.rejects(()=>loadEditorialData(new AbortController().signal))}}finally{globalThis.fetch=original}});
test('runtime loader consumes the exact validated static contract',async()=>{const original=globalThis.fetch;try{globalThis.fetch=async()=>new Response(JSON.stringify(C.feed([record()])));assert.equal((await loadEditorialData(new AbortController().signal)).records.length,1)}finally{globalThis.fetch=original}});

test('shared contract matches its documented checksum independently',async()=>{assert.equal(await C.hash(readFileSync(new URL('../shared/campus-core.mjs',import.meta.url))),readFileSync(new URL('../docs/campus/contract.sha256',import.meta.url),'utf8').trim());});

test('record-scoped source identities cannot collide when component IDs contain hyphens',()=>{const a=record(),b=record();a.id='a-b';a.name='First synthetic';a.sources[0].id='c';b.id='a';b.name='Second synthetic';b.sources[0].id='b-c';const data=adaptEditorialFeed(C.feed([a,b]));assert.equal(new Set(data.sources.map(s=>s.id)).size,2);});
