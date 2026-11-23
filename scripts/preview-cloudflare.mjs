// Local header/routing check, not an emulator for Cloudflare Access or its CDN.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
export async function startPreview(root = path.resolve('.cloudflare-preview'), port = 0) {
    const headers = Object.fromEntries((await fs.readFile(path.join(root, '_headers'), 'utf8')).split('\n').filter(l => l.startsWith('  ')).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
    const server = http.createServer(async (req, res) => {
        try {
            if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, headers); res.end(); return; }
            const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
            let file = path.resolve(root, '.' + pathname);
            if (!file.startsWith(root + path.sep) && file !== root) throw new Error('invalid');
            if (pathname.endsWith('/')) file = path.join(file, 'index.html');
            else if (!path.extname(file)) file += '.html';
            let status = 200;
            if (!await fs.stat(file).then(s => s.isFile(), () => false)) { file = path.join(root, '404.html'); status = 404; }
            const data = await fs.readFile(file);
            res.writeHead(status, { ...headers, 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream', 'Content-Length': data.length }); res.end(req.method === 'HEAD' ? undefined : data);
        } catch { res.writeHead(400, headers); res.end(); }
    });
    await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
    return { origin: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(resolve => server.close(resolve)) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const app = await startPreview(undefined, Number(process.env.PORT ?? 4180)); console.log(app.origin);
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await app.close(); process.exit(0); });
}
