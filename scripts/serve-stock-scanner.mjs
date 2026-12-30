// Runs the scanner on this computer with live prices: node scripts/serve-stock-scanner.mjs
// then open http://localhost:4173/stock-scanner/
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stream } from './price-stream.mjs';
import { status } from './upstox.mjs';
import { chainStream } from './chain.mjs';
import { fno } from './fno.mjs';
import SYMBOLS from '../workers/market-proxy/symbols.js';
import { handle } from '../workers/market-proxy/worker.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };

// FII/DII, open interest and delivery change once a day: check at start and every 3 hours.
const daily = () => execFile(process.execPath, [path.join(root, 'scripts', 'build-market.js')], (e, out, err) => console.log(e ? `Daily NSE data not updated: ${err.trim()}` : out.trim()));
const events = () => execFile(process.execPath, [path.join(root, 'scripts', 'build-events.mjs')], (e, out, err) => console.log(e ? `Event dates not updated: ${err.trim()}` : out.trim()));
const indexes = () => execFile(process.execPath, [path.join(root, 'scripts', 'build-indexes.mjs')], (e, out, err) => console.log(e ? `Index data not updated: ${err.trim()}` : out.trim()));
daily(); setInterval(daily, 3 * 3600e3); indexes(); setInterval(indexes, 3 * 3600e3); events(); setInterval(events, 12 * 3600e3);

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/stream') return await stream(url, req, res);
    if (url.pathname === '/api/broker') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ upstox: await status() })); }
    if (url.pathname === '/api/chain') return await chainStream(url, req, res);
    if (url.pathname === '/api/fno') {
      const s = url.searchParams.get('stock'); let code = 200, body;
      if (!SYMBOLS.includes(s)) [code, body] = [400, { error: 'unknown stock' }]; else try { body = await fno(s); } catch (e) { [code, body] = [502, { error: e.message }]; }
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(body));
    }
    if (url.pathname === '/api/market' || url.pathname === '/api/news' || url.pathname === '/api/gift' || url.pathname === '/api/index' || url.pathname === '/api/options') {
      const r = await handle(new Request(url, { method: req.method }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) throw new Error('outside');
    if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
    // Only web file types are served, so keys in private/ can never reach a browser.
    if (!types[path.extname(file)] || path.relative(root, await fs.realpath(file)).toLowerCase().startsWith('private')) throw new Error('not served');
    const body = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173/stock-scanner/'));
