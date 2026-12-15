#!/usr/bin/env node
/**
 * install.mjs — Zero-Dependency Antigravity Custom Theme Mod Installer & Uninstaller
 * Usage:
 *   node install.mjs                          (auto-detect Antigravity & install)
 *   node install.mjs --path "C:\...\Antigravity"
 *   node install.mjs --uninstall              (restore backup & remove mod)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MARKER_START = '<!-- AG-ULTIMATE-THEME-MOD-START -->';
const MARKER_END = '<!-- AG-ULTIMATE-THEME-MOD-END -->';

const MOD_FILES = [
  'theme-tokens.css',
  'palette-extractor.js',
  'particles-and-sfx.js',
  'theme-engine.js',
  'theme-studio.js',
  'antigravity-injector.js'
];

function parseArgs() {
  const args = process.argv.slice(2);
  let customPath = null;
  let uninstall = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--uninstall' || args[i] === '-u') uninstall = true;
    if ((args[i] === '--path' || args[i] === '-p') && args[i + 1]) {
      customPath = args[i + 1];
      i++;
    }
  }
  return { customPath, uninstall };
}

function getCandidateInstallDirs(customPath) {
  if (customPath) return [path.resolve(customPath)];
  const home = os.homedir();
  const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  const programFiles = process.env.PROGRAMFILES || 'C:\\Program Files';

  if (process.platform === 'win32') {
    return [
      path.join(localAppData, 'Programs', 'Antigravity'),
      path.join(localAppData, 'Antigravity'),
      path.join(programFiles, 'Antigravity')
    ];
  }
  if (process.platform === 'darwin') {
    return [
      '/Applications/Antigravity.app/Contents/Resources/app',
      path.join(home, 'Applications', 'Antigravity.app', 'Contents', 'Resources', 'app')
    ];
  }
  return [
    '/usr/share/antigravity/resources/app',
    '/opt/Antigravity/resources/app',
    path.join(home, '.local', 'share', 'antigravity', 'resources', 'app')
  ];
}

function findRendererHtml(baseDir) {
  if (!fs.existsSync(baseDir)) return null;

  // Common Electron / VS Code-based IDE renderer HTML paths
  const directCandidates = [
    path.join(baseDir, 'resources', 'app', 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
    path.join(baseDir, 'resources', 'app', 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
    path.join(baseDir, 'resources', 'app', 'dist', 'index.html'),
    path.join(baseDir, 'resources', 'app', 'index.html'),
    path.join(baseDir, 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
    path.join(baseDir, 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
    path.join(baseDir, 'dist', 'index.html'),
    path.join(baseDir, 'index.html')
  ];

  for (const candidate of directCandidates) {
    if (fs.existsSync(candidate)) return candidate;
  }

  // Shallow recursive fallback search (max depth 5)
  const queue = [{ dir: baseDir, depth: 0 }];
  while (queue.length) {
    const { dir, depth } = queue.shift();
    if (depth > 5) continue;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const ent of entries) {
      if (ent.name === 'node_modules' || ent.name === 'custom-theme-mod') continue;
      const full = path.join(dir, ent.name);
      if (ent.isFile() && (ent.name === 'workbench.html' || ent.name === 'index.html')) {
        return full;
      }
      if (ent.isDirectory()) {
        queue.push({ dir: full, depth: depth + 1 });
      }
    }
  }
  return null;
}

function relaxCspIfNeeded(html) {
  // Allow blob: and data: for wallpaper/video/SVG ornaments inside Electron CSP
  return html.replace(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi, (metaTag) => {
    let updated = metaTag;
    if (!updated.includes('blob:')) {
      updated = updated.replace(/img-src\s+/i, 'img-src blob: data: ');
      updated = updated.replace(/media-src\s+/i, 'media-src blob: data: ');
    }
    return updated;
  });
}

function installMod(htmlPath) {
  const htmlDir = path.dirname(htmlPath);
  const backupPath = `${htmlPath}.ag-theme-bak`;
  const targetModDir = path.join(htmlDir, 'custom-theme-mod');

  if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(htmlPath, backupPath);
    console.log(`[Backup] File asli disimpan ke: ${backupPath}`);
  }

  fs.mkdirSync(targetModDir, { recursive: true });
  for (const file of MOD_FILES) {
    const src = path.join(__dirname, file);
    if (!fs.existsSync(src)) {
      throw new Error(`File mod tidak ditemukan di repo: ${file}`);
    }
    fs.copyFileSync(src, path.join(targetModDir, file));
  }

  let html = fs.readFileSync(backupPath, 'utf-8');
  html = relaxCspIfNeeded(html);

  const injectionBlock = `
${MARKER_START}
<link rel="stylesheet" href="./custom-theme-mod/theme-tokens.css" />
<script type="module" src="./custom-theme-mod/antigravity-injector.js"></script>
${MARKER_END}`;

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${injectionBlock}\n</head>`);
  } else if (html.includes('</body>')) {
    html = html.replace('</body>', `${injectionBlock}\n</body>`);
  } else {
    html += `\n${injectionBlock}\n`;
  }

  fs.writeFileSync(htmlPath, html, 'utf-8');
  console.log(`[Sukses] Ultimate Custom Theme Mod berhasil dipasang ke:\n  ${htmlPath}`);
  console.log('\nSilakan RESTART aplikasi Antigravity, lalu klik tombol "Theme Mod" di kiri bawah (atau tekan Alt+T).');
}

function uninstallMod(htmlPath) {
  const htmlDir = path.dirname(htmlPath);
  const backupPath = `${htmlPath}.ag-theme-bak`;
  const targetModDir = path.join(htmlDir, 'custom-theme-mod');

  if (fs.existsSync(backupPath)) {
    fs.copyFileSync(backupPath, htmlPath);
    fs.unlinkSync(backupPath);
    console.log(`[Restore] File asli Antigravity dikembalikan dari backup.`);
  } else {
    let html = fs.readFileSync(htmlPath, 'utf-8');
    const regex = new RegExp(`${MARKER_START}[\\s\\S]*?${MARKER_END}`, 'g');
    html = html.replace(regex, '');
    fs.writeFileSync(htmlPath, html, 'utf-8');
    console.log(`[Clean] Tag injeksi dibersihkan dari ${htmlPath}`);
  }

  if (fs.existsSync(targetModDir)) {
    fs.rmSync(targetModDir, { recursive: true, force: true });
    console.log(`[Clean] Folder ${targetModDir} dihapus.`);
  }
  console.log('\n[Sukses] Uninstall selesai. Silakan restart Antigravity untuk kembali ke tema default.');
}

function main() {
  const { customPath, uninstall } = parseArgs();
  const candidates = getCandidateInstallDirs(customPath);

  let foundHtml = null;
  for (const dir of candidates) {
    foundHtml = findRendererHtml(dir);
    if (foundHtml) break;
  }

  if (!foundHtml) {
    console.error('[Error] Folder instalasi Antigravity tidak ditemukan otomatis.');
    console.error('Jalankan ulang dengan path instalasi Antigravity kamu, contoh:');
    console.error('  node install.mjs --path "C:\\Users\\NAMAMU\\AppData\\Local\\Programs\\Antigravity"');
    process.exit(1);
  }

  if (uninstall) uninstallMod(foundHtml);
  else installMod(foundHtml);
}

main();
