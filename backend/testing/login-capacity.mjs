// Measure real password verification separately from workloads with existing sessions.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {operationEnvironment} from './operations-fixtures.mjs';
import {syntheticAccount} from './fixtures.mjs';
import {client} from './client.mjs';

const e = await operationEnvironment();
try {
    const users = [];
    for (let i = 0; i < 12; i++) {
        const account = await syntheticAccount(e.service);
        const browser = client(e.origin);
        assert.equal((await browser.bootstrap()).status, 200);
        users.push({account,browser});
    }
    const signIn = ({account,browser}) => browser.request('/api/v1/auth/login', 'POST', {
        email:account.email, password:account.password
    });
    const start = performance.now();
    const first = await Promise.all(users.map(signIn));
    const burstMs = Math.round(performance.now() - start);
    let retried = 0;
    for (const [i,response] of first.entries()) {
        if (response.status === 200) {
            assert.equal(response.data.authenticated,true);
            continue;
        }
        assert.equal(response.status,503);
        assert.equal(response.data.error.code,'AUTH_BUSY');
        const retry = await signIn(users[i]);
        assert.equal(retry.status,200);
        assert.equal(retry.data.authenticated,true);
        retried++;
    }
    assert.equal(e.service.db.prepare('SELECT count(*) AS n FROM login_failures').get().n,0);
    console.log(JSON.stringify({sessions:users.length,firstWaveAdmitted:users.length-retried,
        temporaryBusy:retried,successfulAfterPacedRetry:retried,burstMs,
        totalMsIncludingRetry:Math.round(performance.now()-start)},null,2));
} finally { await e.cleanup(); }
