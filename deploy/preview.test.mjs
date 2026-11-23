import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
const config = JSON.parse(await fs.readFile('deploy/cloudflare-preview.json', 'utf8'));
test('Cloudflare preview: isolated project/branch, closed production, no backend bindings or secrets', async () => {
    const wrangler = JSON.parse(await fs.readFile('wrangler.jsonc', 'utf8')), project = JSON.parse(await fs.readFile('deploy/cloudflare-project.template.json', 'utf8'));
    assert.equal(wrangler.pages_build_output_dir, '.cloudflare-preview'); assert.equal(wrangler.name, 'nipsa-' + config.application + '-phase1');
    assert.equal(project.source.config.production_deployments_enabled, false); assert.deepEqual(project.source.config.preview_branch_includes, [config.previewBranch]);
    for (const field of ['vars', 'kv_namespaces', 'd1_databases', 'r2_buckets', 'services']) assert.equal(wrangler[field], undefined);
    const access = JSON.parse(await fs.readFile('deploy/cloudflare-access-checklist.json', 'utf8'));
    assert.equal(access.defaultAction, 'deny'); assert.equal(access.allow.length, 0); assert.equal(access.requiredHostnames.length, 2);
});
test('Cloudflare preview: byte-verified static manifest, bounded assets, no credentials/databases/source/private materials', async () => {
    const manifest = JSON.parse(await fs.readFile('.cloudflare-preview-manifest.json', 'utf8'));
    assert.ok(manifest.files.length > 5); assert.ok(manifest.files.length < 20000); assert.equal(manifest.restrictedAccessRequired, true);
    for (const file of manifest.files) {
        assert.ok(!/(^|\/)(?:backend|design-review|node_modules|\.git|CNAME|\.env[^/]*|trial\.json|credentials[^/]*|mailbox\.json)(\/|$)|\.(sqlite|db|pem|key|bundle|zip|map)$/i.test(file.path), file.path);
        const data = await fs.readFile('.cloudflare-preview/' + file.path); assert.equal(file.sha256, createHash('sha256').update(data).digest('hex')); assert.equal(data.length, file.bytes); assert.ok(data.length <= 25 * 1024 * 1024);
    }
});
test('Cloudflare preview: noindex, security headers, real 404 and honest application boundaries', async () => {
    const headers = await fs.readFile('.cloudflare-preview/_headers', 'utf8'), html = await fs.readFile('.cloudflare-preview/index.html', 'utf8');
    for (const expected of ['X-Robots-Tag: noindex', 'X-Content-Type-Options: nosniff', "frame-ancestors 'none'", "object-src 'none'", "connect-src 'self'"]) assert.ok(headers.includes(expected), expected);
    assert.ok(headers.includes(config.application === 'pharmaideia' ? 'Cache-Control: no-cache' : 'Cache-Control: private, no-store'));
    assert.ok(!headers.includes('unsafe-eval')); assert.match(html, /noindex,nofollow,noarchive/);
    assert.match(await fs.readFile('.cloudflare-preview/robots.txt', 'utf8'), /Disallow: \//);
    assert.match(await fs.readFile('.cloudflare-preview/404.html', 'utf8'), /no account, payment or publishing backend/);
    if (config.application === 'website') { assert.match(html, /Phase 1 review preview/); assert.ok(!html.includes('googletagmanager.com/gtag')); assert.match(html, /https:\/\/nipsaunilesa.com.ng/); }
    if (config.application === 'editorial') assert.match(html, /No live authentication, shared storage or publishing/);
    if (config.application === 'pharmaideia') {
        assert.match(html, /separate secured test backend/); assert.ok(!html.includes('/access/bridge.mjs'));
        const manifest = JSON.parse(await fs.readFile('.cloudflare-preview/manifest.webmanifest', 'utf8'));
        assert.equal(manifest.scope, './'); assert.equal(manifest.start_url, './');
    }
});
