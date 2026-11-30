import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
import {operationEnvironment} from '../testing/operations-fixtures.mjs';
import {enableSyntheticPayments} from '../testing/capacity-fixture.mjs';

test('paid registration receipts are unique, privileged and reflect holds, including after provider retry',async()=>{
    const e=await operationEnvironment();
    try {
        const admin=await e.member('administrator'), student=await e.member(), provider=enableSyntheticPayments(e);
        const body={packageId:'fixture',requestId:randomUUID()};
        const order=async()=>admin.c.request('/api/v1/admin/payments/orders','POST',body);
        const [a,b]=await Promise.all([order(),order()]);
        assert.equal(a.status,200);assert.equal(b.status,200);assert.equal(a.data.id,b.data.id);
        const ref=a.data.reference;
        assert.equal(provider.references.size,1);
        const path='/api/v1/admin/payments/dues-receipts';
        assert.equal((await student.c.request(path)).status,403);
        assert.deepEqual((await admin.c.request(path)).data.receipts,[]);
        const send=async(evt)=>{
            return fetch(e.origin+'/api/v1/payments/webhook',{method:'POST',headers:{'x-paystack-signature':provider.sign(evt)},body:JSON.stringify(evt)});
        };
        const charge={event:'charge.success',data:{reference:ref}};
        const db=e.service.db;
        const payments=e.operations.payments;
        const verify=payments.provider.verify.bind(payments.provider);
        payments.provider.verify=async reference=>({...await verify(reference), status:'failed'});
        assert.equal((await send(charge)).status,503);
        assert.equal(db.prepare('SELECT count(*) n FROM payment_events').get().n,0);
        payments.provider.verify=verify;
        db.exec("CREATE TRIGGER synthetic_failure BEFORE INSERT ON payment_events BEGIN SELECT RAISE(ABORT,'synthetic storage failure');END");
        assert.equal((await send(charge)).status,503);
        assert.equal(db.prepare('SELECT status FROM payment_orders').get().status,'created');
        db.exec('DROP TRIGGER synthetic_failure');
        for(const reply of await Promise.all([send(charge),send(charge)])) assert.equal(reply.status,200);
        const ledger=await admin.c.request(path);
        assert.equal(ledger.data.receipts.length,1);assert.equal(ledger.data.receipts[0].status,'paid');
        assert.equal((await order()).data.checkoutUrl,null);
        assert.equal((await send({event:'refund.processed',data:{amount:20,transaction:{reference:ref}}})).status,200);
        payments.provider.verify=async()=>({reference:ref,id:1,amount:1000,currency:'NGN',domain:'test',status:'pending'});
        assert.equal((await payments.reconcile(ref)).status,'refunded');
        const held=await admin.c.request(path);assert.equal(held.data.receipts.length,1);assert.equal(held.data.receipts[0].status,'refunded');
        assert.equal(db.prepare('SELECT count(*) n FROM payment_events').get().n,2);
    } finally {await e.cleanup();}
});

test('API budgets isolate authenticated peers and persist revocation and expiry decisions',async()=>{
    const e=await operationEnvironment();
    try{
        const student=await e.member(), raw=student.c.cookie.split('=')[1], peer='shared-test-peer';
        const member=e.service.session(raw);
        for(let i=0;i<300;i++)e.service.apiSession(null,peer);
        assert.throws(()=>e.service.apiSession(null,peer),{code:'RATE_LIMITED'});
        assert.equal(e.service.apiSession(raw,peer).user.id,student.user.id);
        e.service.logout(member);
        assert.throws(()=>e.service.apiSession(raw,peer),{code:'RATE_LIMITED'});
        e.advance(60001);
        assert.equal(e.service.apiSession(raw,peer),null);
    }finally{await e.cleanup();}
});
