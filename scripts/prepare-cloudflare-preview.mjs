// Copies a static-only allowlist into an isolated upload directory. Never deploys.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const config = JSON.parse(await fs.readFile('deploy/cloudflare-preview.json', 'utf8'));
const output = path.resolve('.cloudflare-preview');
await fs.rm(output, { recursive: true, force: true }); await fs.mkdir(output);
const root = path.resolve(config.sourceDirectory), files = [];
async function walk(directory, prefix = '') {
    for (const item of await fs.readdir(directory, { withFileTypes: true })) {
        const relative = path.posix.join(prefix, item.name);
        if (item.isSymbolicLink()) throw new Error('Symlink refused: ' + relative);
        if (item.isDirectory()) await walk(path.join(directory, item.name), relative);
        else files.push(relative);
    }
}
if (config.application === 'pharmaideia') {
    const { publicAssets } = await import('../student-pwa/src/pwa/cache-policy.js');
    files.push(...publicAssets.map(p => p === './' ? 'index.html' : p.replace(/^\.\//, '')), 'sw.js');
} else await walk(root);
const excluded = /(?:^|\/)(?:CNAME|\.env[^/]*|\.git|node_modules|backend|design-review|credentials[^/]*|trial\.json|mailbox\.json)(?:\/|$)|\.(?:sqlite(?:-wal|-shm)?|db|pem|key|zip|bundle|map)$/i;
for (const relative of new Set(files)) {
    if (excluded.test(relative)) continue;
    if (relative.startsWith('/') || relative.split('/').includes('..')) throw new Error('Invalid asset path.');
    const source = path.join(root, relative), stat = await fs.lstat(source);
    if (!(await fs.realpath(source)).startsWith(root + path.sep)) throw new Error('Asset escapes source directory.');
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 25 * 1024 * 1024) throw new Error('Unsafe or oversized preview asset: ' + relative);
    let bytes = await fs.readFile(source);
    if (relative.endsWith('.html')) {
        let html = bytes.toString();
        if (config.application === 'website' && !html.includes('Phase 1 review preview')) throw new Error('Use npm run build:preview; production output cannot become a preview.');
        if (config.application !== 'website') html = html.replace(/<body([^>]*)>/, '<body$1><aside class="phase1-preview-notice" aria-label="Phase 1 preview notice">' +
            (config.application === 'editorial' ? 'Editorial Mode A review preview · Browser-local data only · No live authentication, shared storage or publishing.' :
                'PHARMAIDEIA Phase 1 static review · Account services require the separate secured test backend. No real registration or payments.') + '</aside>')
            .replace('</head>', '<link rel="stylesheet" href="/preview-notice.css"></head>');
        if (config.application === 'pharmaideia') html = html.replace(/<link\b/g, '<link crossorigin="anonymous"').replace(/<img\b/g, '<img crossorigin="anonymous"');
        html = html.replace(/<meta\s+name="robots"[^>]*>/gi, '').replace('</head>', '<meta name="robots" content="noindex,nofollow,noarchive"></head>');
        bytes = Buffer.from(html);
    }
    const target = path.join(output, relative); await fs.mkdir(path.dirname(target), { recursive: true }); await fs.writeFile(target, bytes);
}
if (config.application !== 'website') await fs.writeFile(path.join(output, 'preview-notice.css'), '.phase1-preview-notice{padding:12px 20px;background:#fff3cd;color:#3b3214;font:600 14px/1.5 system-ui,sans-serif;position:relative;z-index:10;text-align:center}');
if (config.application === 'editorial') await fs.appendFile(path.join(output, 'preview-notice.css'), '\n@media(min-width:761px){.phase1-preview-notice{margin-left:250px}}');
// A real 404 prevents Cloudflare's automatic SPA fallback for /api and private paths.
await fs.writeFile(path.join(output, '404.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex,nofollow"><title>Unavailable in this preview</title><h1>Unavailable in this preview</h1><p>This static preview has no account, payment or publishing backend.</p><a href="/">Return to preview</a></html>');
await fs.writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
if (config.application === 'pharmaideia') {
    // Preview-only derivatives: retain source hashes, cache the notice offline and
    // make a changed static release trigger the existing worker update experience.
    await fs.appendFile(path.join(output, 'styles/app.css'), '\n' + await fs.readFile(path.join(output, 'preview-notice.css'), 'utf8'));
    const publicDigest = createHash('sha256');
    for (const relative of [...new Set(files)].sort()) publicDigest.update(await fs.readFile(path.join(output, relative)));
    const policy = path.join(output, 'src/pwa/cache-policy.js');
    const version = publicDigest.digest('hex').slice(0, 16);
    const original = await fs.readFile(policy, 'utf8');
    const updated = original.replace('${cachePrefix}v7`', '${cachePrefix}v7-phase1-' + version + '`');
    if (updated === original) throw new Error('Review the source worker cache version before packaging.');
    await fs.writeFile(policy, updated);
}

await fs.copyFile('deploy/cloudflare-headers.txt', path.join(output, '_headers'));
// No SPA catch-all or invalid redirect statuses. Missing private/API routes use 404.html.
// Manifest stays local for handoff. It is deliberately outside the upload folder.
const hashes = [];
async function hashWalk(dir, prefix = '') {
    for (const item of await fs.readdir(dir, { withFileTypes: true })) {
        const relative = path.posix.join(prefix, item.name);
        if (item.isDirectory()) await hashWalk(path.join(dir, item.name), relative);
        else { const bytes = await fs.readFile(path.join(dir, item.name)); hashes.push({ path: relative, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }); }
    }
}
await hashWalk(output);
const manifest = { schemaVersion: 1, application: config.application, commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    trackedChangesPresent: Boolean(execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim()), restrictedAccessRequired: true, files: hashes };
await fs.writeFile('.cloudflare-preview-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ application: config.application, directory: output, files: hashes.length, bytes: hashes.reduce((n, f) => n + f.bytes, 0), uploaded: false }));
