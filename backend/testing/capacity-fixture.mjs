// Synthetic fixture for the hermetic benchmark only.
import assert from 'node:assert/strict';
import {randomUUID, randomBytes, createHmac} from 'node:crypto';
import {PaymentOperations} from '../src/providers/paystack.mjs';

export function seedCapacity(e) {
    const {service, operations} = e, {db} = service;
    assert.equal(service.config.mode, 'test');
    assert.equal(new URL(e.origin).hostname, '127.0.0.1');
    const users = [];
    const account = db.prepare("INSERT INTO accounts(id,email,name,level,status,dues_verified,ownership_verified,created_at) VALUES(?,?,?,200,'active',1,?,?)");
    const role = db.prepare("INSERT INTO roles VALUES(?,'student',NULL,'[]')");
    service.tx(() => {
        for (let i = 0; i < 5000; i++) {
            const id = randomUUID();
            account.run(id, id+'@capacity.example.invalid', 'Synthetic learner '+i, e.now(), e.now());
            role.run(id);
            if (i < 2000) {
                const raw = service.createSession(service.account(id));
                users.push({id, cookie:'pharmaideia_session='+raw, csrf:service.csrf(raw)});
            }
        }
        const message = db.prepare('INSERT INTO community_messages(author,body,mentions,request_id,fingerprint,created_at,updated_at) VALUES(?,?,?,?,?,?,?)');
        for (let n = 0; n < 90; n++)
            message.run(users[n % 12].id, 'Synthetic conversation '+n, '[]', randomUUID(), 'fixture', e.now(), e.now());
    });
    const admin = service.session(e.admin.c.cookie.split('=')[1]);
    const {cbt, engine} = operations;
    const blueprint = db.prepare('SELECT question_id FROM cbt_blueprints WHERE exam_id=? ORDER BY rowid')
        .all(e.exam.id).map(row => row.question_id);
    const startsAt = new Date(e.now()+1000).toISOString();
    for (let i = 0; i < 500; i += 100) {
        const studentIds = users.slice(i,i+100).map(u => u.id);
        const exam = cbt.createExam(admin,{courseId:e.course.id, requestId:null, title:'Synthetic capacity assessment', kind:'periodic',
            startsAt, durationMinutes:15, attemptLimit:1, capacity:100, questionIds:blueprint});
        const batch = cbt.batch(admin, exam.id, {revision:exam.revision, title:'Synthetic selected cohort', startsAt, capacity:100, studentIds});
        cbt.schedule(admin, exam.id, {revision:batch.revision, action:'schedule'});
        engine.configure(admin, exam.id, {revision:0, opensAt:startsAt, closesAt:new Date(Date.parse(startsAt)+900000).toISOString(),
            releaseQuestions:true, instructions:'Isolated capacity exercise.'});
    }
    const offset = e.now()+1001-Date.now();
    service.config.now = () => Date.now()+offset;
    return users;
}

export function enableSyntheticPayments(e) {
    const secret = 'sk_test_'+randomBytes(24).toString('hex'), references = new Map();
    e.service.config.paymentPackages = {fixture:{purpose:'dues', amount:1000, currency:'NGN'}};
    e.service.config.paystack = {secret, transport:async(url, options) => {
        if (options.method === 'POST') {
            const {reference} = JSON.parse(options.body);
            assert.ok(!references.has(reference));
            references.set(reference, references.size+1);
            return Response.json({status:true, data:{reference, authorization_url:'https://checkout.paystack.com/test-only'}});
        }
        const reference = url.split('/').pop();
        return Response.json({status:true, data:{reference, id:references.get(reference), amount:1000, currency:'NGN', domain:'test', status:'success'}});
    }};
    e.operations.payments = new PaymentOperations(e.service);
    return {references, sign:body => createHmac('sha512', secret).update(JSON.stringify(body)).digest('hex')};
}
