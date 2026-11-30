import assert from 'node:assert/strict';
import test from 'node:test';
import {synchronize} from '../ui/operations/sync.mjs';

test('polling resumes after hidden/offline idle and retries an unapplied snapshot', async t => {
    const doc = new EventTarget(), win = new EventTarget(), net = {onLine:false};
    const original = new Map();
    for (const [key,value] of Object.entries({document:doc,window:win,navigator:net})) {
        original.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
        Object.defineProperty(globalThis,key,{value,configurable:true});
    }
    t.after(() => {
        for (const [key,descriptor] of original) {
            if(descriptor) Object.defineProperty(globalThis,key,descriptor);
            else delete globalThis[key];
        }
    });
    t.mock.timers.enable({apis:['setTimeout']});
    let calls=0, applies=0, failures=0;
    doc.hidden=true;
    const stop=synchronize(async()=>{calls++;return {version:1};},async()=>{
        applies++; if(applies===1)throw new Error('unavailable');
    },{interval:100,onError:()=>{failures++;}});
    const tick=async(ms)=>{t.mock.timers.tick(ms);await new Promise(resolve=>setImmediate(resolve));};
    await tick(1000);assert.equal(calls,0);
    doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
    await tick(1000);assert.equal(calls,0);
    net.onLine=true;win.dispatchEvent(new Event('online'));
    await tick(120);assert.equal(failures,1);
    await tick(240);assert.equal(applies,2);
    await tick(120);assert.equal(calls,3);assert.equal(applies,2);
    stop();win.dispatchEvent(new Event('online'));
    await tick(1000);assert.equal(calls,3);
});
