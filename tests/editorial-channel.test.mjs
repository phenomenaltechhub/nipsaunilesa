import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync, sign, createHash} from 'node:crypto';
import {inspect} from '../scripts/editorial-channel.mjs';
const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const key=publicKey.export({type:'spki',format:'pem'});
const header={schema:'nipsa-editorial-review/v1',channel:'local-review',id:'a'.repeat(32),kind:'Article',revision:8,preparedAt:Math.floor(Date.now()/1000)};
const content={title:'Synthetic article',summary:'Summary',body:'Editorial body',category:'Article',credit:'Fictional editor',seoTitle:'Article',seoDescription:'Sufficiently detailed synthetic description.',expiry:''};
const item={...header,action:'stage',content,media:[]};
function seal(data){const b=Buffer.from(JSON.stringify(data));return {payload:b.toString('base64'),signature:sign(null,b,privateKey).toString('base64')};}
test('verifies the exact bytes against an independently supplied key',()=>{
  assert.equal(inspect(seal(item),key).record.id,item.id);
  assert.throws(()=>inspect({...seal(item),payload:seal({...item,revision:9}).payload},key));
  const other=generateKeyPairSync('ed25519').publicKey.export({type:'spki',format:'pem'});
  assert.throws(()=>inspect(seal(item),other));
});
test('rejects private fields, invalid identities, links and media',()=>{
  for(const bad of [{...item,content:{...content,sourceNotes:'private'}},{...item,id:'../unexpected'},
    {...item,kind:'Academic Resource',content:{...content,resourceUrl:'file:///tmp/document'}},
    {...item,media:[{mime:'image/webp',alt:'Image',credit:'Fixture',sha256:createHash('sha256').update('other').digest('hex'),data:'YWJj'}]}]){
    assert.throws(()=>inspect(seal(bad),key));
  }
});
test('expired releases and signed withdrawals produce content-free tombstones',()=>{
  for(const value of [{...item,content:{...content,expiry:'2000-01-01'}},{...header,action:'withdraw'}]){
    const {record,blobs}=inspect(seal(value),key);
    assert.equal(record.action,'withdraw');assert.equal(record.revision,8);
    assert.equal(record.content,undefined);assert.deepEqual(blobs,[]);
  }
});
