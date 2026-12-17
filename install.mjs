#!/usr/bin/env node
/**
 * install.mjs — Zero-Dependency Custom Theme Mod Installer & Uninstaller
 * Supports Antigravity (default), Cursor, VS Code, and Windsurf desktop apps.
 *
 * Usage:
 *   node install.mjs                              (auto-detect Antigravity & install)
 *   node install.mjs --dry-run                    (preview detected targets & changes)
 *   node install.mjs --status                     (check current installation status)
 *   node install.mjs --target cursor              (antigravity | cursor | vscode | windsurf | all)
 *   node install.mjs --path "<APP_OR_HTML_PATH>"  (specify custom app folder or workbench.html)
 *   node install.mjs --uninstall                  (restore backup & remove mod files)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readCdpPort } from './cdp-daemon.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MOD_VERSION = '2.2.0';
const MARKER_START = '<!-- AG-ULTIMATE-THEME-MOD-START -->';
const MARKER_END = '<!-- AG-ULTIMATE-THEME-MOD-END -->';
const TRUSTED_TYPES_POLICY_NAME = 'ag-theme-mod';

const MOD_FILES = [
  'theme-tokens.css',
  'palette-extractor.js',
  'particles-and-sfx.js',
  'boot-vfx.js',
  'usage-hud.js',
  'theme-engine.js',
  'theme-studio.js',
  'antigravity-injector.js'
];

const SUPPORTED_TARGETS = ['antigravity', 'cursor', 'vscode', 'windsurf'];

function printHelp() {
  console.log(`
Antigravity Ultimate Custom Theme Mod Installer (v${MOD_VERSION})

Usage:
  node install.mjs [options]

Options:
  --target <ide>   Target IDE: antigravity (default), cursor, vscode, windsurf, or all
  --cdp            Use CDP daemon mode for Antigravity App 2.0 (no workbench.html patch)
  --path <dir>     Custom IDE installation directory or direct workbench.html path
  --dry-run        Preview detected workbench files and CSP adjustments without writing
  --status         Check installation and backup status
  --uninstall, -u  Restore original workbench HTML from backup and remove mod files
  --help, -h       Show this help message

Examples:
  node install.mjs --dry-run
  node install.mjs
  node install.mjs --cdp
  node install.mjs --target cursor
  node install.mjs --path "C:\\Users\\YOU\\AppData\\Local\\Programs\\Antigravity"
  node install.mjs --uninstall
`.trim());
}

function parseArgs(argv = process.argv.slice(2)) {
  const opts = {
    customPath: null,
    target: 'antigravity',
    cdp: false,
    uninstall: false,
    dryRun: false,
    status: false,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--cdp') {
      opts.cdp = true;
    } else if (arg === '--uninstall' || arg === '-u') {
      opts.uninstall = true;
    } else if (arg === '--dry-run' || arg === '-n') {
      opts.dryRun = true;
    } else if (arg === '--status' || arg === '-s') {
      opts.status = true;
    } else if ((arg === '--path' || arg === '-p') && argv[i + 1]) {
      opts.customPath = argv[++i];
    } else if ((arg === '--target' || arg === '-t') && argv[i + 1]) {
      opts.target = argv[++i].toLowerCase();
    }
  }
  return opts;
}

/**
 * Resolves mod asset files from either:
 * 1) Same directory as install.mjs (GitHub repo / plugin root layout)
 * 2) Sibling ../assets directory (Agensi.io skill package layout: scripts/install.mjs + assets/*)
 */
function resolveAssetDir() {
  const candidates = [
    __dirname,
    path.join(__dirname, 'assets'),
    path.join(__dirname, '..', 'assets')
  ];
  for (const dir of candidates) {
    if (MOD_FILES.every((f) => fs.existsSync(path.join(dir, f)))) {
      return dir;
    }
  }
  const missing = MOD_FILES.filter((f) => !fs.existsSync(path.join(__dirname, f)));
  throw new Error(`Missing mod asset file(s): ${missing.join(', ')}`);
}

function getCandidateDirsForTarget(targetName) {
  const home = os.homedir();
  const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  const programFiles = process.env.PROGRAMFILES || 'C:\\Program Files';

  const map = {
    antigravity: {
      win32: [
        path.join(localAppData, 'Programs', 'Antigravity'),
        path.join(localAppData, 'Antigravity'),
        path.join(programFiles, 'Antigravity')
      ],
      darwin: [
        '/Applications/Antigravity.app/Contents/Resources/app',
        path.join(home, 'Applications', 'Antigravity.app', 'Contents', 'Resources', 'app')
      ],
      linux: [
        '/usr/share/antigravity/resources/app',
        '/opt/Antigravity/resources/app',
        path.join(home, '.local', 'share', 'antigravity', 'resources', 'app')
      ]
    },
    cursor: {
      win32: [
        path.join(localAppData, 'Programs', 'cursor'),
        path.join(localAppData, 'Programs', 'Cursor'),
        path.join(programFiles, 'Cursor')
      ],
      darwin: [
        '/Applications/Cursor.app/Contents/Resources/app',
        path.join(home, 'Applications', 'Cursor.app', 'Contents', 'Resources', 'app')
      ],
      linux: [
        '/usr/share/cursor/resources/app',
        '/opt/Cursor/resources/app',
        path.join(home, '.local', 'share', 'cursor', 'resources', 'app')
      ]
    },
    vscode: {
      win32: [
        path.join(localAppData, 'Programs', 'Microsoft VS Code'),
        path.join(programFiles, 'Microsoft VS Code')
      ],
      darwin: [
        '/Applications/Visual Studio Code.app/Contents/Resources/app',
        path.join(home, 'Applications', 'Visual Studio Code.app', 'Contents', 'Resources', 'app')
      ],
      linux: [
        '/usr/share/code/resources/app',
        '/opt/visual-studio-code/resources/app'
      ]
    },
    windsurf: {
      win32: [
        path.join(localAppData, 'Programs', 'Windsurf'),
        path.join(programFiles, 'Windsurf')
      ],
      darwin: [
        '/Applications/Windsurf.app/Contents/Resources/app',
        path.join(home, 'Applications', 'Windsurf.app', 'Contents', 'Resources', 'app')
      ],
      linux: [
        '/usr/share/windsurf/resources/app',
        '/opt/Windsurf/resources/app'
      ]
    }
  };

  const entry = map[targetName];
  if (!entry) return [];
  const platformKey = process.platform === 'win32' ? 'win32' : process.platform === 'darwin' ? 'darwin' : 'linux';
  return entry[platformKey] || [];
}

function getCandidateInstallDirs({ customPath, target }) {
  if (customPath) {
    return [{ ide: 'custom', dir: path.resolve(customPath) }];
  }

  const targets = target === 'all' ? SUPPORTED_TARGETS : [target];
  const results = [];
  for (const t of targets) {
    if (!SUPPORTED_TARGETS.includes(t)) {
      throw new Error(`Unsupported target "${t}". Use one of: ${SUPPORTED_TARGETS.join(', ')}, all`);
    }
    for (const dir of getCandidateDirsForTarget(t)) {
      results.push({ ide: t, dir });
    }
  }
  return results;
}

/**
 * Finds valid workbench renderer HTML file(s) inside an IDE installation directory.
 * Avoids matching unrelated extension or documentation index.html files.
 */
function findRendererHtmls(basePath) {
  if (!fs.existsSync(basePath)) return [];

  const stat = fs.statSync(basePath);
  if (stat.isFile()) {
    return basePath.toLowerCase().endsWith('.html') ? [basePath] : [];
  }

  const directCandidates = [
    path.join(basePath, 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
    path.join(basePath, 'resources', 'app', 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
    path.join(basePath, 'resources', 'app', 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench-jetski-agent.html'),
    path.join(basePath, 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
    path.join(basePath, 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
    path.join(basePath, 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench-jetski-agent.html'),
    path.join(basePath, 'resources', 'app', 'dist', 'index.html'),
    path.join(basePath, 'resources', 'app', 'index.html'),
    path.join(basePath, 'dist', 'index.html')
  ];

  const found = [];
  const seen = new Set();
  for (const candidate of directCandidates) {
    if (fs.existsSync(candidate)) {
      const normalized = path.resolve(candidate);
      if (!seen.has(normalized)) {
        seen.add(normalized);
        found.push(normalized);
      }
    }
  }
  if (found.length > 0) return found;

  // Safe constrained fallback: only search for workbench*.html inside vs/code trees
  const SKIP_DIRS = new Set(['node_modules', 'extensions', 'custom-theme-mod', '.git', 'locales', 'resources_backup']);
  const queue = [{ dir: basePath, depth: 0 }];
  while (queue.length) {
    const { dir, depth } = queue.shift();
    if (depth > 6) continue;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      if (SKIP_DIRS.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isFile() && /^workbench.*\.html$/i.test(ent.name)) {
        const normalized = path.resolve(full);
        if (!seen.has(normalized)) {
          seen.add(normalized);
          found.push(normalized);
        }
      } else if (ent.isDirectory()) {
        queue.push({ dir: full, depth: depth + 1 });
      }
    }
  }
  return found;
}

/**
 * Parses and updates Content-Security-Policy meta tag directives safely:
 * - Ensures img-src and media-src permit blob: and data: (adds media-src if absent)
 * - Ensures style-src permits 'unsafe-inline' for dynamic theme styles
 * - Appends 'ag-theme-mod' to trusted-types allowlist when a trusted-types directive exists
 */
export function relaxCspIfNeeded(html) {
  return html.replace(/<meta\b[^>]*>/gi, (metaTag) => {
    if (!/http-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')/i.test(metaTag)) {
      return metaTag;
    }
    return metaTag.replace(
      /(content\s*=\s*)(?:"([^"]*)"|'([^']*)')/i,
      (_match, attrPrefix, dblContent, sglContent) => {
        const quote = dblContent !== undefined ? '"' : "'";
        const content = dblContent !== undefined ? dblContent : sglContent;

        const rawDirectives = content
          .split(';')
          .map((d) => d.trim())
          .filter(Boolean);

        const directiveOrder = [];
        const directiveMap = new Map();

        for (const item of rawDirectives) {
          const parts = item.split(/\s+/).filter(Boolean);
          if (parts.length === 0) continue;
          const name = parts[0].toLowerCase();
          const values = parts.slice(1);
          if (!directiveMap.has(name)) {
            directiveOrder.push(name);
            directiveMap.set(name, values);
          } else {
            directiveMap.get(name).push(...values);
          }
        }

        const ensureTokens = (name, tokens, fallbackBase = ["'self'"]) => {
          if (!directiveMap.has(name)) {
            directiveOrder.push(name);
            directiveMap.set(name, [...fallbackBase, ...tokens]);
            return;
          }
          const vals = directiveMap.get(name);
          for (const tok of tokens) {
            if (!vals.includes(tok)) vals.push(tok);
          }
        };

        ensureTokens('img-src', ['blob:', 'data:']);
        ensureTokens('media-src', ['blob:', 'data:']);
        ensureTokens('style-src', ["'unsafe-inline'"]);

        if (directiveMap.has('trusted-types')) {
          const ttVals = directiveMap.get('trusted-types');
          if (!ttVals.includes('*') && !ttVals.includes(TRUSTED_TYPES_POLICY_NAME)) {
            ttVals.push(TRUSTED_TYPES_POLICY_NAME);
          }
        }

        const rebuilt = directiveOrder
          .map((name) => `${name} ${directiveMap.get(name).join(' ')}`.trim())
          .join('; ');

        return `${attrPrefix}${quote}${rebuilt}${quote}`;
      }
    );
  });
}

function handleFsError(err, targetPath) {
  if (err && (err.code === 'EACCES' || err.code === 'EPERM')) {
    console.error(`\n[Permission Error] Cannot write to:\n  ${targetPath}`);
    if (process.platform === 'win32') {
      console.error('Tip: Close Antigravity completely, then re-run this command in an Administrator terminal.');
    } else {
      console.error('Tip: Close the app completely, then re-run with elevated permissions:');
      console.error('  sudo node install.mjs');
    }
    process.exit(1);
  }
  throw err;
}

function checkStatus(htmlPath) {
  const htmlDir = path.dirname(htmlPath);
  const backupPath = `${htmlPath}.ag-theme-bak`;
  const targetModDir = path.join(htmlDir, 'custom-theme-mod');
  const metaPath = path.join(targetModDir, 'mod-meta.json');

  const html = fs.readFileSync(htmlPath, 'utf-8');
  const injected = html.includes(MARKER_START) && html.includes(MARKER_END);
  const hasBackup = fs.existsSync(backupPath);
  const hasModDir = fs.existsSync(targetModDir);

  let meta = null;
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    } catch {
      meta = null;
    }
  }

  console.log(`\nTarget HTML : ${htmlPath}`);
  console.log(`Status      : ${injected && hasModDir ? 'INSTALLED' : injected ? 'PARTIAL (assets missing)' : 'NOT INSTALLED'}`);
  console.log(`Backup      : ${hasBackup ? backupPath : 'None'}`);
  if (meta?.version) {
    console.log(`Mod Version : v${meta.version} (installed ${meta.installedAt || 'unknown'})`);
  }
}

function installMod(htmlPath, assetDir, { dryRun = false } = {}) {
  const htmlDir = path.dirname(htmlPath);
  const backupPath = `${htmlPath}.ag-theme-bak`;
  const targetModDir = path.join(htmlDir, 'custom-theme-mod');

  const sourceHtmlPath = fs.existsSync(backupPath) ? backupPath : htmlPath;
  const originalHtml = fs.readFileSync(sourceHtmlPath, 'utf-8');
  const updatedCspHtml = relaxCspIfNeeded(originalHtml);
  const cspChanged = updatedCspHtml !== originalHtml;

  const injectionBlock = `
${MARKER_START}
<link rel="stylesheet" href="./custom-theme-mod/theme-tokens.css" />
<script type="module" src="./custom-theme-mod/antigravity-injector.js"></script>
${MARKER_END}`;

  let patchedHtml = updatedCspHtml;
  if (patchedHtml.includes('</head>')) {
    patchedHtml = patchedHtml.replace('</head>', `${injectionBlock}\n</head>`);
  } else if (patchedHtml.includes('</body>')) {
    patchedHtml = patchedHtml.replace('</body>', `${injectionBlock}\n</body>`);
  } else {
    patchedHtml += `\n${injectionBlock}\n`;
  }

  if (dryRun) {
    console.log(`\n[Dry Run] Would patch: ${htmlPath}`);
    console.log(`  - Backup file : ${fs.existsSync(backupPath) ? 'already exists (kept untouched)' : `create ${backupPath}`}`);
    console.log(`  - Copy assets : ${MOD_FILES.length} files from ${assetDir} -> ${targetModDir}`);
    console.log(`  - CSP update  : ${cspChanged ? 'yes (blob:, data:, unsafe-inline, trusted-types)' : 'none needed'}`);
    return;
  }

  try {
    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(htmlPath, backupPath);
      console.log(`[Backup] Original file saved to: ${backupPath}`);
    }

    fs.mkdirSync(targetModDir, { recursive: true });
    for (const file of MOD_FILES) {
      fs.copyFileSync(path.join(assetDir, file), path.join(targetModDir, file));
    }
    const bundledAssetsDir = path.join(assetDir, 'assets');
    if (fs.existsSync(bundledAssetsDir)) {
      fs.cpSync(bundledAssetsDir, path.join(targetModDir, 'assets'), { recursive: true, force: true });
    }

    fs.writeFileSync(
      path.join(targetModDir, 'mod-meta.json'),
      JSON.stringify({ version: MOD_VERSION, installedAt: new Date().toISOString() }, null, 2),
      'utf-8'
    );

    fs.writeFileSync(htmlPath, patchedHtml, 'utf-8');
    console.log(`[Installed] Ultimate Custom Theme Mod v${MOD_VERSION} patched into:\n  ${htmlPath}`);
  } catch (err) {
    handleFsError(err, htmlPath);
  }
}

function uninstallMod(htmlPath, { dryRun = false } = {}) {
  const htmlDir = path.dirname(htmlPath);
  const backupPath = `${htmlPath}.ag-theme-bak`;
  const targetModDir = path.join(htmlDir, 'custom-theme-mod');

  if (dryRun) {
    console.log(`\n[Dry Run] Would uninstall from: ${htmlPath}`);
    console.log(`  - Restore HTML : ${fs.existsSync(backupPath) ? `from ${backupPath}` : 'strip injection markers'}`);
    console.log(`  - Remove dir   : ${fs.existsSync(targetModDir) ? targetModDir : 'not present'}`);
    return;
  }

  try {
    if (fs.existsSync(backupPath)) {
      fs.copyFileSync(backupPath, htmlPath);
      fs.unlinkSync(backupPath);
      console.log(`[Restored] Original HTML restored from backup: ${htmlPath}`);
    } else {
      let html = fs.readFileSync(htmlPath, 'utf-8');
      const regex = new RegExp(`\\r?\\n?${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g');
      html = html.replace(regex, '');
      fs.writeFileSync(htmlPath, html, 'utf-8');
      console.log(`[Cleaned] Injection tags removed from: ${htmlPath}`);
    }

    if (fs.existsSync(targetModDir)) {
      fs.rmSync(targetModDir, { recursive: true, force: true });
      console.log(`[Cleaned] Removed folder: ${targetModDir}`);
    }
  } catch (err) {
    handleFsError(err, htmlPath);
  }
}

const CDP_PID_FILE = path.join(__dirname, 'cdp-daemon.pid');
const CDP_LOG_FILE = path.join(__dirname, 'cdp-daemon.log');
const CDP_PORT = Number(process.env.AG_THEME_PORT || 47829);

function isPidRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readCdpDaemonPid() {
  if (!fs.existsSync(CDP_PID_FILE)) return null;
  const pid = Number(fs.readFileSync(CDP_PID_FILE, 'utf-8').trim());
  return isPidRunning(pid) ? pid : null;
}

function checkCdpHealth() {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${CDP_PORT}/health`, { timeout: 1200 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

function patchWindowsShortcuts(enable = true, dryRun = false) {
  if (process.platform !== 'win32') return [];
  const home = os.homedir();
  const appData = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
  const candidates = [
    path.join(home, 'Desktop', 'Antigravity.lnk'),
    path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Antigravity', 'Antigravity.lnk'),
    path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Antigravity.lnk')
  ].filter((p) => fs.existsSync(p));

  if (candidates.length === 0) return [];
  if (dryRun) {
    return candidates.map((p) => ({ path: p, changed: true, dryRun: true }));
  }

  const psScript = [
    '$sh = New-Object -ComObject WScript.Shell;',
    ...(candidates.map((lnk) => {
      const esc = lnk.replace(/'/g, "''");
      return enable
        ? `$s = $sh.CreateShortcut('${esc}'); if ($s.Arguments -notmatch '--remote-debugging-port=') { $s.Arguments = ($s.Arguments + ' --remote-debugging-port=0').Trim(); $s.Save(); Write-Output 'PATCHED:${esc}' } else { Write-Output 'OK:${esc}' };`
        : `$s = $sh.CreateShortcut('${esc}'); $next = ($s.Arguments -replace '\\s*--remote-debugging-port=\\d+', '').Trim(); if ($next -ne $s.Arguments) { $s.Arguments = $next; $s.Save(); Write-Output 'CLEANED:${esc}' } else { Write-Output 'OK:${esc}' };`;
    }))
  ].join(' ');

  const res = spawnSync('powershell.exe', ['-NoProfile', '-Command', psScript], { encoding: 'utf-8' });
  return (res.stdout || '').split(/\r?\n/).filter(Boolean);
}

function getAutoStartPath() {
  const home = os.homedir();
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
    return path.join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'AntigravityUltimateTheme.vbs');
  }
  if (process.platform === 'darwin') {
    return path.join(home, 'Library', 'LaunchAgents', 'com.antigravity.ultimate-theme.plist');
  }
  const cfg = process.env.XDG_CONFIG_HOME || path.join(home, '.config');
  return path.join(cfg, 'autostart', 'antigravity-ultimate-theme.desktop');
}

function manageAutoStart(enable = true, dryRun = false) {
  const target = getAutoStartPath();
  if (dryRun) return target;
  if (!enable) {
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
      return `REMOVED:${target}`;
    }
    return `NONE:${target}`;
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  const daemonScript = path.join(__dirname, 'cdp-daemon.mjs');
  const nodeBin = process.execPath;
  if (process.platform === 'win32') {
    const vbs = [
      'Set sh = CreateObject("WScript.Shell")',
      `sh.CurrentDirectory = "${__dirname.replace(/"/g, '""')}"`,
      `sh.Run """${nodeBin.replace(/"/g, '""')}"" ""${daemonScript.replace(/"/g, '""')}""", 0, False`
    ].join('\r\n') + '\r\n';
    fs.writeFileSync(target, vbs, 'utf-8');
  } else if (process.platform === 'darwin') {
    const plist = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>\n  <key>Label</key><string>com.antigravity.ultimate-theme</string>\n  <key>ProgramArguments</key><array><string>${nodeBin}</string><string>${daemonScript}</string></array>\n  <key>RunAtLoad</key><true/>\n  <key>KeepAlive</key><true/>\n</dict></plist>\n`;
    fs.writeFileSync(target, plist, 'utf-8');
  } else {
    const desktop = `[Desktop Entry]\nType=Application\nName=Antigravity Ultimate Theme Daemon\nExec="${nodeBin}" "${daemonScript}"\nHidden=false\nNoDisplay=true\nX-GNOME-Autostart-enabled=true\n`;
    fs.writeFileSync(target, desktop, 'utf-8');
  }
  return `ENABLED:${target}`;
}

async function runCdpMode(opts) {
  const autoStartPath = getAutoStartPath();
  if (opts.status) {
    const pid = readCdpDaemonPid();
    const healthy = await checkCdpHealth();
    const cdpPort = readCdpPort();
    console.log('\n[CDP Mode Status]');
    console.log(`  Daemon PID  : ${pid || 'Not running'}`);
    console.log(`  Asset Server: ${healthy ? `http://127.0.0.1:${CDP_PORT} (OK)` : 'Offline'}`);
    console.log(`  Auto-Start  : ${fs.existsSync(autoStartPath) ? `Enabled (${autoStartPath})` : 'Disabled'}`);
    console.log(`  App CDP Port: ${cdpPort || 'Not detected (launch Antigravity with --remote-debugging-port=0)'}`);
    return;
  }

  if (opts.uninstall) {
    const pid = readCdpDaemonPid();
    if (opts.dryRun) {
      console.log(`\n[Dry Run] Would stop CDP daemon PID=${pid || 'none'}, remove auto-start (${autoStartPath}), and clean shortcuts.`);
      return;
    }
    if (pid) {
      try { process.kill(pid); } catch {}
      console.log(`[CDP] Stopped daemon (PID ${pid})`);
    }
    if (fs.existsSync(CDP_PID_FILE)) fs.unlinkSync(CDP_PID_FILE);
    console.log('[CDP] Auto-Start:', manageAutoStart(false, false));
    const sc = patchWindowsShortcuts(false, false);
    if (sc.length) console.log('[CDP] Shortcuts:', sc.join(', '));
    console.log('\n[Done] CDP daemon stopped, auto-start removed, and shortcuts restored.');
    return;
  }

  if (opts.dryRun) {
    const sc = patchWindowsShortcuts(true, true);
    console.log('\n[Dry Run] CDP Mode (Antigravity App 2.0):');
    console.log(`  - Daemon script : ${path.join(__dirname, 'cdp-daemon.mjs')}`);
    console.log(`  - Asset server  : http://127.0.0.1:${CDP_PORT}`);
    console.log(`  - Auto-Start    : ${autoStartPath}`);
    console.log(`  - Shortcuts     : ${sc.length ? sc.map((s) => s.path).join(', ') : 'none found (launch with --remote-debugging-port=0)'}`);
    return;
  }

  const sc = patchWindowsShortcuts(true, false);
  if (sc.length) console.log('[CDP] Shortcuts:', sc.join(', '));
  else if (process.platform !== 'win32') {
    console.log('[CDP] Tip: Launch Antigravity with --remote-debugging-port=0 so DevToolsActivePort is created.');
  }

  console.log('[CDP] Auto-Start:', manageAutoStart(true, false));

  const existingPid = readCdpDaemonPid();
  if (existingPid && await checkCdpHealth()) {
    console.log(`[CDP] Daemon already running (PID ${existingPid}) at http://127.0.0.1:${CDP_PORT}`);
  } else if (process.platform === 'win32' && fs.existsSync(autoStartPath)) {
    const child = spawn('wscript.exe', ['//B', autoStartPath], { detached: true, stdio: 'ignore', windowsHide: true });
    child.unref();
    console.log(`[CDP] Launched silent background daemon via Startup script at http://127.0.0.1:${CDP_PORT}`);
  } else {
    const logFd = fs.openSync(CDP_LOG_FILE, 'a');
    const child = spawn(process.execPath, [path.join(__dirname, 'cdp-daemon.mjs')], {
      detached: true,
      stdio: ['ignore', logFd, logFd],
      windowsHide: true
    });
    child.unref();
    fs.closeSync(logFd);
    console.log(`[CDP] Started background daemon (PID ${child.pid}) at http://127.0.0.1:${CDP_PORT}`);
  }

  const cdpPort = readCdpPort();
  if (cdpPort) {
    console.log(`[CDP] Detected Antigravity DevToolsActivePort=${cdpPort} — theme will auto-inject within 2–3 seconds.`);
  } else {
    console.log('[CDP] Restart Antigravity from your shortcut so --remote-debugging-port=0 takes effect.');
  }
}

async function main() {
  const opts = parseArgs();
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.cdp) {
    await runCdpMode(opts);
    return;
  }

  const candidates = getCandidateInstallDirs(opts);
  const matchedHtmls = [];
  const seenHtmls = new Set();

  for (const { ide, dir } of candidates) {
    const htmls = findRendererHtmls(dir);
    for (const htmlPath of htmls) {
      if (!seenHtmls.has(htmlPath)) {
        seenHtmls.add(htmlPath);
        matchedHtmls.push({ ide, htmlPath });
      }
    }
    if (opts.target !== 'all' && matchedHtmls.length > 0) {
      break;
    }
  }

  if (matchedHtmls.length === 0) {
    if (opts.target === 'antigravity' && !opts.customPath) {
      console.log('[Info] No workbench.html found (Antigravity App 2.0 detected). Switching to --cdp mode...');
      await runCdpMode(opts);
      return;
    }
    console.error(`[Error] Could not auto-detect ${opts.target} installation directory.`);
    console.error('Re-run with --path pointing to your IDE installation folder or workbench.html, for example:');
    if (process.platform === 'win32') {
      console.error('  node install.mjs --path "C:\\Users\\YOUR_NAME\\AppData\\Local\\Programs\\Antigravity"');
    } else if (process.platform === 'darwin') {
      console.error('  node install.mjs --path "/Applications/Antigravity.app/Contents/Resources/app"');
    } else {
      console.error('  node install.mjs --path "/usr/share/antigravity/resources/app"');
    }
    process.exit(1);
  }

  if (opts.status) {
    for (const { htmlPath } of matchedHtmls) checkStatus(htmlPath);
    return;
  }

  if (opts.uninstall) {
    for (const { htmlPath } of matchedHtmls) uninstallMod(htmlPath, { dryRun: opts.dryRun });
    if (!opts.dryRun) {
      console.log('\n[Done] Uninstall complete. Restart the app to return to the default theme.');
    }
    return;
  }

  const assetDir = resolveAssetDir();
  for (const { htmlPath } of matchedHtmls) installMod(htmlPath, assetDir, { dryRun: opts.dryRun });

  if (opts.dryRun) {
    console.log('\n[Dry Run] No files were modified. Run without --dry-run to apply.');
  } else {
    console.log('\n[Done] Restart Antigravity, then click the "Theme Mod" button at the bottom-left (or press Alt+T).');
    console.log('Note: App auto-updates overwrite workbench.html — just re-run "node install.mjs" after an update.');
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  main();
}
