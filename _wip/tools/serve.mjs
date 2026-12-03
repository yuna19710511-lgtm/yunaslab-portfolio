// Tiny local static server for previews (localhost only). Usage: node serve.mjs <root> <port>
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const [root = 'K:/clade/yunaslab-portfolio', port = '8765'] = process.argv.slice(2);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.json': 'application/json' };
createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p)); if (!file.startsWith(normalize(root))) { res.writeHead(403); return res.end(); }
    const body = await readFile(file); res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body);
  } catch {
    // media not downloaded to the USB copy (mp3 / mp4 are left out of the sparse checkout) → use the live site's file
    const path = new URL(req.url, 'http://x').pathname;
    if (/\.(mp3|mp4)$/i.test(path)) { res.writeHead(302, { Location: 'https://yunaslab.com' + path }); return res.end(); }
    res.writeHead(404); res.end('not found');
  }
}).listen(+port, '127.0.0.1', () => console.log(`preview: http://localhost:${port}/`));
