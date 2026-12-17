#!/usr/bin/env node
/**
 * cdp-daemon.mjs — Zero-Dependency Local Asset Server & CDP Injector for Antigravity App 2.0
 *
 * Serves Ultimate Custom Theme Mod files over http://127.0.0.1:47829 and injects them into
 * running Antigravity App 2.0 pages via Chrome DevTools Protocol (DevToolsActivePort),
 * without modifying app.asar or workbench.html.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PORT = 47829;
const POLL_INTERVAL_MS = 2500;
const PID_FILE = path.join(__dirname, 'cdp-daemon.pid');

const MIME_TYPES = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.html': 'text/html; charset=utf-8'
};

const ALLOWED_FILES = new Set([
  'theme-tokens.css',
  'palette-extractor.js',
  'particles-and-sfx.js',
  'theme-engine.js',
  'theme-studio.js',
  'antigravity-injector.js'
]);

export function getDevToolsActivePortPaths() {
  const home = os.homedir();
  const candidates = [];
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
    const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
    candidates.push(
      path.join(appData, 'antigravity', 'DevToolsActivePort'),
      path.join(appData, 'Antigravity', 'DevToolsActivePort'),
      path.join(localAppData, 'antigravity', 'DevToolsActivePort')
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      path.join(home, 'Library', 'Application Support', 'antigravity', 'DevToolsActivePort'),
      path.join(home, 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort')
    );
  } else {
    const cfg = process.env.XDG_CONFIG_HOME || path.join(home, '.config');
    candidates.push(
      path.join(cfg, 'antigravity', 'DevToolsActivePort'),
      path.join(cfg, 'Antigravity', 'DevToolsActivePort')
    );
  }
  return candidates;
}

export function readCdpPort() {
  for (const p of getDevToolsActivePortPaths()) {
    if (!fs.existsSync(p)) continue;
    try {
      const firstLine = fs.readFileSync(p, 'utf-8').split(/\r?\n/)[0]?.trim();
      const port = Number(firstLine);
      if (Number.isInteger(port) && port > 0 && port < 65536) return port;
    } catch {}
  }
  return null;
}

export function filterAntigravityPages(targets) {
  if (!Array.isArray(targets)) return [];
  return targets.filter((t) => {
    if (!t || t.type !== 'page' || !t.webSocketDebuggerUrl || !t.url) return false;
    if (t.url.startsWith('https://127.0.0.1:')) return true;
    if (t.url.startsWith('http://127.0.0.1:')) {
      const title = String(t.title || '');
      return title === 'Antigravity' || title.endsWith(' - Antigravity');
    }
    return false;
  });
}

function httpGetJson(url, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => {
      let body = '';
      res.setEncoding('utf-8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on('timeout', () => { req.destroy(new Error('HTTP timeout')); });
    req.on('error', reject);
  });
}

/**
 * Minimal RFC 6455 WebSocket single-shot CDP evaluator (works on Node 18+ with zero dependencies).
 */
function cdpEvaluate(wsUrl, expression, timeoutMs = 6000) {
  if (typeof globalThis.WebSocket === 'function') {
    return new Promise((resolve, reject) => {
      const ws = new globalThis.WebSocket(wsUrl);
      const timer = setTimeout(() => {
        try { ws.close(); } catch {}
        reject(new Error('CDP WebSocket timeout'));
      }, timeoutMs);
      ws.addEventListener('open', () => {
        ws.send(JSON.stringify({
          id: 1,
          method: 'Runtime.evaluate',
          params: { expression, returnByValue: true, awaitPromise: true }
        }));
      }, { once: true });
      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data));
          if (msg.id === 1) {
            clearTimeout(timer);
            try { ws.close(); } catch {}
            resolve(msg.result);
          }
        } catch {}
      });
      ws.addEventListener('error', (err) => {
        clearTimeout(timer);
        reject(err);
      }, { once: true });
    });
  }

  return new Promise((resolve, reject) => {
    const parsed = new URL(wsUrl);
    const key = crypto.randomBytes(16).toString('base64');
    const socket = net.createConnection({
      host: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port) || 80
    });
    let buffer = Buffer.alloc(0);
    let upgraded = false;
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error('CDP socket timeout'));
    }, timeoutMs);

    const sendTextFrame = (text) => {
      const payload = Buffer.from(text, 'utf-8');
      const mask = crypto.randomBytes(4);
      const header = [];
      header.push(0x81);
      if (payload.length < 126) {
        header.push(0x80 | payload.length);
      } else if (payload.length < 65536) {
        header.push(0x80 | 126, (payload.length >> 8) & 0xff, payload.length & 0xff);
      } else {
        throw new Error('Payload too large');
      }
      const masked = Buffer.alloc(payload.length);
      for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i % 4];
      socket.write(Buffer.concat([Buffer.from(header), mask, masked]));
    };

    socket.on('connect', () => {
      socket.write(
        `GET ${parsed.pathname}${parsed.search} HTTP/1.1\r\n` +
        `Host: ${parsed.host}\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${key}\r\n` +
        `Sec-WebSocket-Version: 13\r\n\r\n`
      );
    });

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      if (!upgraded) {
        const idx = buffer.indexOf('\r\n\r\n');
        if (idx === -1) return;
        upgraded = true;
        buffer = buffer.subarray(idx + 4);
        sendTextFrame(JSON.stringify({
          id: 1,
          method: 'Runtime.evaluate',
          params: { expression, returnByValue: true, awaitPromise: true }
        }));
      }

      while (buffer.length >= 2) {
        const opcode = buffer[0] & 0x0f;
        let len = buffer[1] & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (buffer.length < 4) return;
          len = buffer.readUInt16BE(2);
          offset = 4;
        } else if (len === 127) {
          if (buffer.length < 10) return;
          len = Number(buffer.readBigUInt64BE(2));
          offset = 10;
        }
        if (buffer.length < offset + len) return;
        const frame = buffer.subarray(offset, offset + len);
        buffer = buffer.subarray(offset + len);
        if (opcode === 0x8) {
          clearTimeout(timer);
          socket.end();
          return;
        }
        if (opcode === 0x1) {
          try {
            const msg = JSON.parse(frame.toString('utf-8'));
            if (msg.id === 1) {
              clearTimeout(timer);
              socket.end();
              resolve(msg.result);
              return;
            }
          } catch {}
        }
      }
    });

    socket.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function buildInjectExpr(serverOrigin) {
  return `(async () => {
    if (window.__AG_ULTIMATE_THEME_ENGINE__) return 'already-active';
    if (window.__AG_ULTIMATE_THEME_LOADING__) return 'loading';
    window.__AG_ULTIMATE_THEME_LOADING__ = true;
    try {
      if (!document.getElementById('ag-ultimate-theme-tokens')) {
        const cssText = await fetch(${JSON.stringify(serverOrigin + '/theme-tokens.css')}).then(r => r.text());
        const st = document.createElement('style');
        st.id = 'ag-ultimate-theme-tokens';
        st.textContent = cssText;
        (document.head || document.documentElement).appendChild(st);
      }
      await import(${JSON.stringify(serverOrigin + '/antigravity-injector.js')});
      return 'injected';
    } catch (err) {
      return 'error:' + (err && err.message ? err.message : String(err));
    } finally {
      window.__AG_ULTIMATE_THEME_LOADING__ = false;
    }
  })()`;
}

function startAssetServer(port = DEFAULT_PORT) {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');

    if (urlPath === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, pid: process.pid, dir: __dirname }));
      return;
    }

    const fileName = urlPath.replace(/^\/+/, '');
    if (!ALLOWED_FILES.has(fileName)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const filePath = path.join(__dirname, fileName);
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Missing file');
      return;
    }

    const ext = path.extname(fileName).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function runOnce(serverOrigin) {
  const cdpPort = readCdpPort();
  if (!cdpPort) return { cdpPort: null, injected: 0 };
  const targets = await httpGetJson(`http://127.0.0.1:${cdpPort}/json`);
  const pages = filterAntigravityPages(targets);
  let injected = 0;
  const expr = buildInjectExpr(serverOrigin);
  for (const page of pages) {
    try {
      const res = await cdpEvaluate(page.webSocketDebuggerUrl, expr);
      const val = res?.result?.value;
      if (val === 'injected') {
        injected++;
        console.log(`[cdp-daemon] Injected into: ${page.title || page.url}`);
      }
    } catch {}
  }
  return { cdpPort, injected };
}

async function main() {
  const port = Number(process.env.AG_THEME_PORT || DEFAULT_PORT);
  const serverOrigin = `http://127.0.0.1:${port}`;
  const server = await startAssetServer(port);
  fs.writeFileSync(PID_FILE, String(process.pid), 'utf-8');
  console.log(`[cdp-daemon] Serving assets at ${serverOrigin} (PID ${process.pid})`);

  const cleanup = () => {
    try { if (fs.existsSync(PID_FILE)) fs.unlinkSync(PID_FILE); } catch {}
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      await runOnce(serverOrigin);
    } catch {} finally {
      busy = false;
    }
  };
  await tick();
  setInterval(tick, POLL_INTERVAL_MS);
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  main().catch((err) => {
    console.error('[cdp-daemon] Fatal:', err);
    process.exit(1);
  });
}
