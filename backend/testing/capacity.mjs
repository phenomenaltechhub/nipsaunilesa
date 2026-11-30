// Uses its own temporary SQLite database and loopback HTTP service. No remote target parameter.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {monitorEventLoopDelay, performance} from 'node:perf_hooks';
import {setTimeout as sleep} from 'node:timers/promises';
import {examinationEnvironment} from './examination-fixtures.mjs';
import {seedCapacity, enableSyntheticPayments} from './capacity-fixture.mjs';
import {verifyAudit, openStore} from '../src/store.mjs';
import {encryptedBackup, restoreBackup} from '../src/backup.mjs';

const seconds = Number(process.argv[2] ?? 120);
assert.ok(Number.isInteger(seconds) && seconds >= 10 && seconds <= 3600);
const questionsPerAttempt = Number(process.argv[3] ?? 1);
assert.ok(Number.isInteger(questionsPerAttempt) && questionsPerAttempt >= 1 && questionsPerAttempt <= 25);
const e = await examinationEnvironment({questionCount: questionsPerAttempt});
const {db} = e.service;
let active = 0, peak = 0;
const samples = [], metrics = [], lag = monitorEventLoopDelay({resolution:10});
async function call(who, path, method='GET', body, expected=200, extra={}) {
    const started = performance.now();
    peak = Math.max(peak, ++active);
    try {
        const response = await fetch(e.origin+'/api/v1'+path, {
            method, redirect:'error', signal:AbortSignal.timeout(30000),
            headers:{Cookie:who.cookie, Origin:e.origin, 'X-CSRF-Token':who.csrf, 'Content-Type':'application/json', ...extra},
            body:body === undefined ? undefined : JSON.stringify(body)
        });
        const data = await response.json();
        assert.equal(response.status, expected, path.split('/')[1]+' '+(data.error?.code ?? ''));
        return data;
    } finally { active--; samples.push(performance.now()-started); }
}
async function phase(name, fn) {
    samples.length=0; peak=0; lag.reset();
    const start=performance.now();
    await fn();
    const elapsed=performance.now()-start;
    const sorted=samples.toSorted((a,b)=>a-b);
    const percentile=q=>Math.round(sorted[Math.ceil(sorted.length*q)-1]);
    metrics.push({name, requests:sorted.length, peakInFlight:peak, seconds:+(elapsed/1000).toFixed(2),
        requestsPerSecond:+(sorted.length*1000/elapsed).toFixed(1), p50ms:percentile(.5), p95ms:percentile(.95),
        p99ms:percentile(.99), eventLoopP99ms:Math.round(lag.percentile(99)/1e6)});
    console.error('Completed '+name);
}
try {
    const users = seedCapacity(e);
    lag.enable();
    const routes=['/community/changes','/community/messages','/notifications','/academic/courses'];
    await phase('2000 distinct sessions in waves of 500',async()=>{
        for(let i=0;i<2000;i+=500) await Promise.all(users.slice(i,i+500).map((u,n)=>call(u,routes[n%4])));
    });
    await phase('1000 simultaneous polls',()=>Promise.all(users.slice(0,1000).map(u=>call(u,'/community/changes'))));
    await phase('500 assigned students start, save, replay and submit',async()=>{
        const cohort=users.slice(0,500);
        const assignments=await Promise.all(cohort.map(u=>call(u,'/cbt/assignments')));
        const attempts=await Promise.all(cohort.map((u,n)=>call(u,'/cbt/assignments/'+assignments[n].assignments[0].id+'/attempts','POST',{})));
        const changes=attempts.map(a=>({compact:true,revision:a.revision,requestId:randomUUID(),
            changes:a.questions.map(q => ({questionId:q.id,selectedIndex:0,flagged:false}))}));
        const hit=(n,action,method,body,status)=>call(cohort[n],'/cbt/attempts/'+attempts[n].id+'/'+action,method,body,status);
        for(let replay=0;replay<2;replay++) await Promise.all(changes.map(async(c,n)=>{
            const ack=await hit(n,'answers','PATCH',c); assert.equal(ack.revision,c.revision+1); assert.equal(ack.compact,true);
        }));
        await Promise.all(changes.map(async(c,n)=>{
            const state=await call(cohort[n],'/cbt/attempts/'+attempts[n].id+'?knownRevision='+(c.revision+1));
            assert.equal(state.unchanged,true); assert.equal(state.questions,undefined);
        }));
        for(const expected of [200,409]) await Promise.all(changes.map((c,n)=>hit(n,'submit','POST',{revision:c.revision+1},expected)));
        const results=db.prepare('SELECT r.encrypted_payload,t.status FROM cbt_attempt_results r JOIN cbt_attempts t ON t.id=r.attempt_id').all();
        assert.equal(results.length,500);
        for(const r of results){assert.equal(r.status,'submitted'); assert.equal(e.operations.engine.decode(r.encrypted_payload).score,2 * questionsPerAttempt);}
        assert.equal(db.prepare('SELECT count(*) n FROM cbt_answer_writes').get().n,500);
    });
    const sandbox=enableSyntheticPayments(e);
    await phase('32 order intents with duplicate create and webhook',async()=>{
        const intents=Array.from({length:32},()=>({packageId:'fixture',requestId:randomUUID()}));
        const rows=await Promise.all(intents.flatMap(body=>[1,2].map(()=>call(e.admin.c,'/admin/payments/orders','POST',body))));
        assert.equal(new Set(rows.map(o=>o.reference)).size,32);
        await Promise.all(rows.map(({reference})=>{
            const body={event:'charge.success',data:{reference}};
            return call({cookie:'',csrf:''},'/payments/webhook','POST',body,200,{'x-paystack-signature':sandbox.sign(body)});
        }));
        const ledger = await call(e.admin.c,'/admin/payments/dues-receipts');
        assert.equal(ledger.receipts.length,32);
        assert.ok(ledger.receipts.every(row=>row.status==='paid'));
        assert.equal(sandbox.references.size,32);
        assert.equal(db.prepare("SELECT count(*) n FROM payment_orders WHERE status='paid'").get().n,32);
        assert.equal(db.prepare("SELECT count(*) n FROM payment_events").get().n,32);
        assert.equal(db.prepare("SELECT count(*) n FROM audit WHERE action='payment.server_paid'").get().n,32);
    });
    await phase('paced endurance with 500 active sessions',async()=>{
        const end=performance.now()+seconds*1000;
        for(let wave=0;performance.now()<end;wave++){
            const start=performance.now();
            await Promise.all(users.slice(0,500).map((u,i)=>call(u,routes[(i+wave)%routes.length])));
            await sleep(Math.max(0,Math.min(end,start+10000)-performance.now()));
        }
    });
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    assert.ok(verifyAudit(db,e.service.config.auditKey));
    // Prove the same records survive a private restore, without publishing a snapshot.
    const restoredFile = join(e.directory,'restored.sqlite');
    const backupDirectory = join(e.directory,'backup');
    await mkdir(backupDirectory,{mode:0o700});
    const archive = await encryptedBackup(e.service, backupDirectory);
    await restoreBackup(archive, restoredFile, e.service.config);
    const restored = openStore(restoredFile);
    try {
        assert.equal(restored.prepare('SELECT count(*) n FROM dues_registration_receipts').get().n,32);
        assert.equal(restored.prepare('SELECT count(*) n FROM cbt_attempt_results').get().n,500);
        assert.equal(restored.prepare('SELECT entry_hash FROM audit ORDER BY id DESC LIMIT 1').get().entry_hash,
            db.prepare('SELECT entry_hash FROM audit ORDER BY id DESC LIMIT 1').get().entry_hash);
    } finally {restored.close();}
    console.log(JSON.stringify({node:process.version,platform:process.platform,registered:db.prepare('SELECT count(*) n FROM accounts').get().n,
        distinctWorkloadSessions:2000,questionsPerAttempt,requestedEnduranceSeconds:seconds,metrics,verifiedPaidOrders:32,verifiedMarkedAttempts:500,verifiedDuesReceipts:32,restoreVerified:true,
        peakCombinedRssMiB:Math.round(process.resourceUsage().maxRSS/1024)},null,2));
} finally {lag.disable();await e.cleanup();}
