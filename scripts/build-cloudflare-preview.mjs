import { spawnSync } from 'node:child_process';
for (const args of [['node_modules/next/dist/bin/next', 'build'], ['scripts/editorial-channel.mjs','--export-assets'], ['scripts/generate-website-reference-feed.mjs'], ['scripts/prepare-cloudflare-preview.mjs']]) {
    const run = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, NIPSA_PREVIEW: '1' } });
    if (run.status !== 0) process.exit(run.status ?? 1);
}
