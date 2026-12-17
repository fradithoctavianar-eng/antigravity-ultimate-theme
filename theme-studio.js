/**
 * theme-studio.js (v4 — Compact Scrollable Table Menu + 20 Main + 20 Bubble Themes + 7 Pro Features)
 * - Scrollable compact tables so 20 Main Themes & 20 Bubble Themes never eat vertical space
 * - Quick Toggles (Master, Full Wallpaper, Media, Particles, Sound FX, Zen Mode, Hide Sidebar)
 * - Wallpaper Dropzone (IndexedDB Persistent!) + Focal Point X/Y + Zoom + Parallax
 * - Composer Ornament Sync + 3 Opening Effects + Ambient Rain/Wind/Lo-Fi Soundscape
 */

import { BUILT_IN_PRESETS, BUBBLE_THEME_PRESETS } from './theme-engine.js';

const DRAWER_STYLES = `
.tm-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 9990;
  pointer-events: none;
  font-family: var(--theme-font-ui, Inter, system-ui, sans-serif);
}
.tm-drawer-overlay[data-open="true"] { pointer-events: auto; }
.tm-scrim-click {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 15, 0.35);
  opacity: 0;
  transition: opacity 0.24s ease;
}
.tm-drawer-overlay[data-open="true"] .tm-scrim-click { opacity: 1; }
.tm-drawer {
  position: absolute;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(410px, calc(100vw - 24px));
  background: var(--theme-modal-bg, rgba(13, 19, 34, 0.95));
  color: var(--theme-text-primary, #f1f5f9);
  border: 1px solid var(--theme-border-strong, rgba(56, 189, 248, 0.42));
  border-radius: 18px;
  box-shadow: -16px 20px 60px rgba(0, 0, 0, 0.58);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform: translateX(calc(100% + 28px));
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.tm-drawer-overlay[data-open="true"] .tm-drawer { transform: translateX(0); }
.tm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px;
  border-bottom: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
}
.tm-title { display: flex; flex-direction: column; gap: 2px; }
.tm-title strong { font-size: 14.5px; letter-spacing: -0.01em; }
.tm-title span { font-size: 11px; color: var(--theme-text-muted, #94a3b8); }
.tm-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.tm-card {
  background: rgba(255, 255, 255, 0.032);
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.15));
  border-radius: 13px;
  padding: 11px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.tm-card-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--theme-primary-accent, #38bdf8);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.tm-filter-bar {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.tm-filter-chip {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.22));
  background: rgba(255, 255, 255, 0.04);
  color: var(--theme-text-secondary, #cbd5e1);
  cursor: pointer;
}
.tm-filter-chip[data-active="true"] {
  background: var(--theme-primary-accent, #38bdf8);
  border-color: var(--theme-primary-accent, #38bdf8);
  color: #06101f;
}

/* COMPACT SCROLLABLE TABLE CONTAINER */
.tm-table-scroll {
  max-height: 205px;
  overflow-y: auto;
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.22);
}
.tm-table-scroll::-webkit-scrollbar {
  width: 6px;
}
.tm-table-scroll::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 999px;
}
.tm-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.tm-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--theme-modal-bg, rgba(13, 19, 34, 0.98));
  color: var(--theme-text-muted, #94a3b8);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
  padding: 6px 9px;
  border-bottom: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
}
.tm-table tbody tr {
  cursor: pointer;
  border-bottom: 1px solid rgba(148, 163, 184, 0.08);
  transition: background 0.14s ease;
}
.tm-table tbody tr:last-child { border-bottom: none; }
.tm-table tbody tr:hover {
  background: color-mix(in srgb, var(--theme-primary-accent, #38bdf8) 12%, transparent);
}
.tm-table tbody tr[data-selected="true"] {
  background: color-mix(in srgb, var(--theme-primary-accent, #38bdf8) 20%, transparent);
}
.tm-table td {
  padding: 6px 9px;
  vertical-align: middle;
}
.tm-swatch-bar {
  width: 34px;
  height: 18px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  display: inline-block;
  vertical-align: middle;
}
.tm-bubble-chip {
  width: 38px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  vertical-align: middle;
}
.tm-row-name { font-weight: 700; font-size: 12px; display: block; line-height: 1.2; }
.tm-row-tag { font-size: 10px; color: var(--theme-text-muted, #94a3b8); }
.tm-check-badge {
  font-size: 11px;
  font-weight: 700;
  color: var(--theme-primary-accent, #38bdf8);
}

.tm-toggle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.tm-toggle-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.tm-switch {
  appearance: none;
  width: 32px;
  height: 18px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.35);
  position: relative;
  cursor: pointer;
  transition: background 0.2s ease;
  flex-shrink: 0;
}
.tm-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #ffffff;
  transition: transform 0.2s ease;
}
.tm-switch:checked { background: var(--theme-primary-accent, #38bdf8); }
.tm-switch:checked::after { transform: translateX(14px); }

.tm-dropzone {
  border: 1.5px dashed var(--theme-border-strong, rgba(56, 189, 248, 0.48));
  border-radius: 11px;
  padding: 11px 10px;
  text-align: center;
  cursor: pointer;
  background: color-mix(in srgb, var(--theme-primary-accent, #38bdf8) 7%, transparent);
}
.tm-dropzone:hover { background: color-mix(in srgb, var(--theme-primary-accent, #38bdf8) 14%, transparent); }
.tm-dropzone strong { display: block; font-size: 12px; margin-bottom: 2px; }
.tm-dropzone span { font-size: 10.5px; color: var(--theme-text-muted, #94a3b8); }
.tm-chip-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.tm-btn {
  background: rgba(255, 255, 255, 0.06);
  color: var(--theme-text-primary, #f1f5f9);
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.2));
  padding: 6px 9px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
}
.tm-btn:hover { border-color: var(--theme-primary-accent, #38bdf8); }
.tm-btn-active {
  background: linear-gradient(135deg, var(--theme-primary-accent, #38bdf8), var(--theme-secondary-accent, #a855f7));
  border: none;
  color: #fff;
}
.tm-accordion {
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.15));
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);
  overflow: hidden;
}
.tm-accordion summary {
  list-style: none;
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  user-select: none;
}
.tm-accordion summary::-webkit-details-marker { display: none; }
.tm-accordion summary::after {
  content: '▾';
  font-size: 12px;
  color: var(--theme-text-muted, #94a3b8);
  transition: transform 0.2s ease;
}
.tm-accordion[open] summary::after { transform: rotate(180deg); }
.tm-acc-body {
  padding: 10px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  border-top: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.12));
}
.tm-field { display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; }
.tm-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.tm-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.tm-select, .tm-input {
  width: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.22));
  background: rgba(0, 0, 0, 0.28);
  color: var(--theme-text-primary, #f1f5f9);
  font-size: 11.5px;
}
.tm-range { width: 100%; accent-color: var(--theme-primary-accent, #38bdf8); }
.tm-footer {
  padding: 9px 14px;
  border-top: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tm-status {
  font-size: 11px;
  color: var(--theme-text-muted, #94a3b8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;

let _ttPolicy = null;
let _ttInitTried = false;

function getTrustedTypesPolicy() {
  if (_ttInitTried) return _ttPolicy;
  _ttInitTried = true;
  if (typeof window !== 'undefined' && window.trustedTypes && typeof window.trustedTypes.createPolicy === 'function') {
    try {
      _ttPolicy = window.trustedTypes.createPolicy('ag-theme-mod', {
        createHTML: (input) => input
      });
    } catch {
      _ttPolicy = window.trustedTypes.defaultPolicy || null;
    }
  }
  return _ttPolicy;
}

function setSafeHTML(element, html) {
  const policy = getTrustedTypesPolicy();
  if (policy && typeof policy.createHTML === 'function') {
    element.innerHTML = policy.createHTML(html);
  } else {
    element.innerHTML = html;
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class ThemeStudio {
  constructor(engine) {
    this.engine = engine;
    this.isOpen = false;
    this.activeCategory = 'all';
    this.statusMessage = '20 Main Themes & 20 Bubble Themes ready.';
    this._injectStyles();
    this._buildDrawer();
  }

  _injectStyles() {
    if (document.getElementById('theme-mod-drawer-styles')) return;
    const style = document.createElement('style');
    style.id = 'theme-mod-drawer-styles';
    style.textContent = DRAWER_STYLES;
    document.head.appendChild(style);
  }

  _buildDrawer() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'tm-drawer-overlay';
    this.overlay.setAttribute('data-open', 'false');

    setSafeHTML(this.overlay, `
      <div class="tm-scrim-click" id="tm-scrim"></div>
      <aside class="tm-drawer" role="dialog" aria-label="Theme Mod Menu">
        <div class="tm-header">
          <div class="tm-title">
            <strong>✦ Theme Mod Menu</strong>
            <span>20 Main Themes • 20 Bubble Themes • Antigravity Ready</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <input type="checkbox" class="tm-switch" id="tm-master-switch" title="Master Mod ON/OFF" />
            <button class="tm-btn" id="tm-close-btn" style="padding:4px 8px;" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="tm-scroll" id="tm-scroll"></div>
        <div class="tm-footer">
          <span class="tm-status" id="tm-status"></span>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="tm-btn" id="tm-undo-btn">Undo</button>
            <button class="tm-btn" id="tm-reset-btn">Reset</button>
          </div>
        </div>
      </aside>
    `);

    document.body.appendChild(this.overlay);
    this.scrollEl = this.overlay.querySelector('#tm-scroll');
    this.statusEl = this.overlay.querySelector('#tm-status');
    this.masterSwitch = this.overlay.querySelector('#tm-master-switch');

    this.overlay.querySelector('#tm-scrim').addEventListener('click', () => this.close());
    this.overlay.querySelector('#tm-close-btn').addEventListener('click', () => this.close());
    this.masterSwitch.addEventListener('change', (e) => {
      this.engine.setEnabled(e.target.checked);
      this._setStatus(e.target.checked ? 'Theme Mod enabled.' : 'Theme Mod disabled.');
    });
    this.overlay.querySelector('#tm-undo-btn').addEventListener('click', () => {
      const ok = this.engine.undo();
      this._setStatus(ok ? 'Undo applied.' : 'Nothing to undo yet.');
      this._renderContent();
    });
    this.overlay.querySelector('#tm-reset-btn').addEventListener('click', () => {
      this.engine.resetDefault();
      this._setStatus('Reset to default theme.');
      this._renderContent();
    });

    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    };
    window.addEventListener('keydown', this._onKeyDown);
  }

  open() {
    this.isOpen = true;
    this.overlay.setAttribute('data-open', 'true');
    this._renderContent();
  }

  close() {
    this.isOpen = false;
    this.overlay.setAttribute('data-open', 'false');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  _setStatus(msg) {
    this.statusMessage = msg;
    if (this.statusEl) this.statusEl.textContent = msg;
  }

  _renderContent() {
    const s = this.engine.getState();
    this.masterSwitch.checked = Boolean(s.enabled);
    this.statusEl.textContent = this.statusMessage;

    const filteredThemes = this.activeCategory === 'all'
      ? BUILT_IN_PRESETS
      : BUILT_IN_PRESETS.filter((p) => p.category === this.activeCategory);

    const hasParticles = s.particles.preset !== 'off';

    setSafeHTML(this.scrollEl, `
      <!-- 1. SCROLLABLE TABLE: 20 MAIN THEMES -->
      <div class="tm-card">
        <div class="tm-card-title">
          <span>1. Main Themes (${filteredThemes.length}/${BUILT_IN_PRESETS.length})</span>
        </div>
        <div class="tm-filter-bar">
          ${[
            ['all', 'All'],
            ['fantasy', 'Fantasy'],
            ['cyber', 'Cyber'],
            ['dark', 'Dark'],
            ['light', 'Light']
          ].map(([cat, label]) => `
            <button class="tm-filter-chip" data-cat="${cat}" data-active="${this.activeCategory === cat}">${label}</button>
          `).join('')}
        </div>
        <div class="tm-table-scroll">
          <table class="tm-table">
            <thead>
              <tr>
                <th style="width:46px;">Swatch</th>
                <th>Theme Name</th>
                <th style="width:40px;text-align:right;">Active</th>
              </tr>
            </thead>
            <tbody>
              ${filteredThemes.map((p) => `
                <tr data-preset-id="${escapeHtml(p.id)}" data-selected="${s.presetId === p.id}">
                  <td><span class="tm-swatch-bar" style="background:${escapeHtml(p.previewGradient)}"></span></td>
                  <td>
                    <span class="tm-row-name">${escapeHtml(p.name)}</span>
                    <span class="tm-row-tag">${escapeHtml(p.tag)}</span>
                  </td>
                  <td style="text-align:right;">
                    <span class="tm-check-badge">${s.presetId === p.id ? '✓' : ''}</span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. SCROLLABLE TABLE: 20 CHAT BUBBLE THEMES -->
      <div class="tm-card">
        <div class="tm-card-title">
          <span>2. Chat Bubble Themes (${BUBBLE_THEME_PRESETS.length} Styles)</span>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:10.5px;text-transform:none;letter-spacing:0;color:var(--theme-text-secondary);cursor:pointer;">
            <span>Ornaments</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-ornaments" ${s.bubbles.ornamentsEnabled ? 'checked' : ''} style="transform:scale(0.8);" />
          </label>
        </div>
        <div class="tm-table-scroll">
          <table class="tm-table">
            <thead>
              <tr>
                <th style="width:48px;">Style</th>
                <th>Bubble Name</th>
                <th style="width:40px;text-align:right;">Active</th>
              </tr>
            </thead>
            <tbody>
              ${BUBBLE_THEME_PRESETS.map((b) => `
                <tr data-bubble-theme="${escapeHtml(b.id)}" data-selected="${s.bubbles.themeId === b.id}">
                  <td><span class="tm-bubble-chip" style="${escapeHtml(b.previewStyle)}">${escapeHtml(b.badge || '✦')}</span></td>
                  <td>
                    <span class="tm-row-name">${escapeHtml(b.name)}</span>
                    <span class="tm-row-tag">${escapeHtml(b.tag)}</span>
                  </td>
                  <td style="text-align:right;">
                    <span class="tm-check-badge">${s.bubbles.themeId === b.id ? '✓' : ''}</span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 3. QUICK FEATURE TOGGLES -->
      <div class="tm-card">
        <div class="tm-card-title"><span>3. Quick Toggles</span></div>
        <div class="tm-toggle-grid">
          <label class="tm-toggle-pill">
            <span>Full Wallpaper</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-fullwall" ${s.media.fullWallpaper ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-pill">
            <span>Show Media</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-wall" ${s.media.enabled ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-pill">
            <span>Particles</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-part" ${hasParticles ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-pill">
            <span>Sound FX</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-sfx" ${s.audio.enabled ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-pill" title="Shortcut: Alt + Shift + Z">
            <span>Zen Mode</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-zen" ${s.zenMode ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-pill" title="Shortcut: Alt + Shift + B">
            <span>Hide Sidebar</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-hide-sb" ${s.sidebarHidden ? 'checked' : ''} />
          </label>
        </div>
      </div>

      <!-- 4. WALLPAPER UPLOAD (PERSISTENT VIA INDEXEDDB + FOCAL X/Y) -->
      <div class="tm-card">
        <div class="tm-card-title">
          <span>4. Photo / Video Wallpaper (Auto-Save)</span>
          ${s.media.type !== 'none' ? `<button class="tm-btn" id="tm-clear-media" style="padding:2px 7px;font-size:10px;">Remove</button>` : ''}
        </div>
        <label class="tm-dropzone" id="tm-dropzone">
          <strong>${s.media.type === 'none' ? 'Click or Drop Photo / Video' : `Saved Media (${escapeHtml(s.media.type.toUpperCase())}) — Replace`}</strong>
          <span>Persisted locally (IndexedDB) • Auto-adaptive OKLCH UI palette</span>
          <input type="file" id="tm-media-input" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" style="display:none;" />
        </label>
        <div class="tm-chip-row">
          ${[
            ['vibrant-neon', 'Vibrant Neon'],
            ['deep-oled', 'Deep OLED'],
            ['soft-pastel', 'Soft Pastel'],
            ['daylight-frost', 'Daylight Frost']
          ].map(([id, label]) => `
            <button class="tm-btn ${s.media.mood === id ? 'tm-btn-active' : ''}" data-mood="${id}">${label}</button>
          `).join('')}
        </div>
        <div class="tm-grid-2">
          <label class="tm-field">
            <span>Focal X (${s.media.focalX ?? 50}%)</span>
            <input class="tm-range" type="range" id="tm-focal-x" min="0" max="100" value="${s.media.focalX ?? 50}" />
          </label>
          <label class="tm-field">
            <span>Focal Y (${s.media.focalY ?? 50}%)</span>
            <input class="tm-range" type="range" id="tm-focal-y" min="0" max="100" value="${s.media.focalY ?? 50}" />
          </label>
        </div>
        <div class="tm-grid-2">
          <label class="tm-field">
            <span>Zoom (${Math.round((s.media.zoom ?? 1.02) * 100)}%)</span>
            <input class="tm-range" type="range" id="tm-media-zoom" min="1.0" max="1.45" step="0.01" value="${s.media.zoom ?? 1.02}" />
          </label>
          <label class="tm-field">
            <span>Screen Fit</span>
            <select class="tm-select" id="tm-media-fit">
              <option value="cover" ${s.media.fit === 'cover' ? 'selected' : ''}>Full Cover</option>
              <option value="contain" ${s.media.fit === 'contain' ? 'selected' : ''}>Contain</option>
              <option value="fill" ${s.media.fit === 'fill' ? 'selected' : ''}>Stretch</option>
            </select>
          </label>
        </div>
        <label class="tm-row" style="font-size:11.5px;">
          <span>Subtle Mouse Parallax on Wallpaper</span>
          <input type="checkbox" class="tm-switch" id="tm-media-parallax" ${s.media.parallax ? 'checked' : ''} />
        </label>
      </div>

      <!-- 5. PRO SETTINGS (SIDEBAR, OPENING FX, COMPOSER, AMBIENT AUDIO) -->
      <details class="tm-accordion">
        <summary>⚙️ Transparency, Opening FX &amp; Ambient Audio</summary>
        <div class="tm-acc-body">
          <div class="tm-grid-2">
            <label class="tm-field">
              <span>Sidebar Opacity (${Math.round((s.media.sidebarOpacity ?? 0.22) * 100)}%)</span>
              <input class="tm-range" type="range" id="tm-sidebar-op" min="0" max="0.85" step="0.02" value="${s.media.sidebarOpacity ?? 0.22}" />
            </label>
            <label class="tm-field">
              <span>Sidebar Blur (${s.media.sidebarBlur ?? 2}px)</span>
              <input class="tm-range" type="range" id="tm-sidebar-blur" min="0" max="16" step="1" value="${s.media.sidebarBlur ?? 2}" />
            </label>
          </div>
          <label class="tm-field">
            <span>Full Wallpaper Dim Scrim (${Math.round((s.media.fullwallScrim ?? 0.08) * 100)}%)</span>
            <input class="tm-range" type="range" id="tm-fullwall-scrim" min="0" max="0.65" step="0.02" value="${s.media.fullwallScrim ?? 0.08}" />
          </label>
          <div class="tm-grid-2">
            <label class="tm-field">
              <span>Opening Effect</span>
              <select class="tm-select" id="tm-open-fx">
                <option value="blur-fade" ${s.openingEffect === 'blur-fade' ? 'selected' : ''}>Cinematic Blur Fade</option>
                <option value="cyber-glitch" ${s.openingEffect === 'cyber-glitch' ? 'selected' : ''}>Cyber Glitch Boot</option>
                <option value="curtain-reveal" ${s.openingEffect === 'curtain-reveal' ? 'selected' : ''}>Curtain Reveal</option>
              </select>
            </label>
            <label class="tm-field">
              <span>AI Typing Indicator</span>
              <select class="tm-select" id="tm-typing-style">
                <option value="starlight-pulse" ${s.typingIndicatorStyle === 'starlight-pulse' ? 'selected' : ''}>Starlight Pulse</option>
                <option value="cyber-scanline" ${s.typingIndicatorStyle === 'cyber-scanline' ? 'selected' : ''}>Cyber Scanline</option>
                <option value="floating-dots" ${s.typingIndicatorStyle === 'floating-dots' ? 'selected' : ''}>Floating Dots</option>
              </select>
            </label>
          </div>
          <label class="tm-row" style="font-size:11.5px;">
            <span>Sync Ornaments to Composer Box</span>
            <input type="checkbox" class="tm-switch" id="tm-comp-orn" ${s.composer.syncOrnaments ? 'checked' : ''} />
          </label>
          <div class="tm-grid-2">
            <label class="tm-field">
              <span>Ambient Soundscape</span>
              <select class="tm-select" id="tm-amb-preset">
                <option value="off" ${(s.audio.ambientPreset || 'off') === 'off' ? 'selected' : ''}>Off</option>
                <option value="gentle-rain" ${s.audio.ambientPreset === 'gentle-rain' ? 'selected' : ''}>Gentle Rain</option>
                <option value="night-wind" ${s.audio.ambientPreset === 'night-wind' ? 'selected' : ''}>Night Wind</option>
                <option value="lofi-hum" ${s.audio.ambientPreset === 'lofi-hum' ? 'selected' : ''}>Lo-Fi Warm Hum</option>
              </select>
            </label>
            <label class="tm-field">
              <span>Ambient Volume (${Math.round((s.audio.ambientVolume ?? 0.22) * 100)}%)</span>
              <input class="tm-range" type="range" id="tm-amb-vol" min="0" max="0.8" step="0.02" value="${s.audio.ambientVolume ?? 0.22}" />
            </label>
          </div>
          <div class="tm-grid-2">
            <label class="tm-field">
              <span>Particle Effect</span>
              <select class="tm-select" id="tm-part-preset">
                <option value="off" ${s.particles.preset === 'off' ? 'selected' : ''}>Off</option>
                <option value="starlight" ${s.particles.preset === 'starlight' ? 'selected' : ''}>Starlight</option>
                <option value="sakura" ${s.particles.preset === 'sakura' ? 'selected' : ''}>Sakura Petals</option>
                <option value="fireflies" ${s.particles.preset === 'fireflies' ? 'selected' : ''}>Fireflies</option>
                <option value="matrix" ${s.particles.preset === 'matrix' ? 'selected' : ''}>Matrix Sparks</option>
                <option value="snow" ${s.particles.preset === 'snow' ? 'selected' : ''}>Gentle Snow</option>
              </select>
            </label>
            <label class="tm-field">
              <span>SFX Sound Pack</span>
              <select class="tm-select" id="tm-sfx-pack">
                <option value="scifi-crystal" ${s.audio.pack === 'scifi-crystal' ? 'selected' : ''}>Sci-Fi Crystal</option>
                <option value="soft-mechanical" ${s.audio.pack === 'soft-mechanical' ? 'selected' : ''}>Soft Mechanical</option>
                <option value="minimal-bubble" ${s.audio.pack === 'minimal-bubble' ? 'selected' : ''}>Minimal Bubble</option>
              </select>
            </label>
          </div>
          <label class="tm-field">
            <span>Welcome Screen Greeting</span>
            <input class="tm-input" id="tm-welcome-text" value="${escapeHtml(s.welcomeGreeting || '')}" placeholder="What should we build today?" />
          </label>
        </div>
      </details>
    `);

    this._bindDrawerEvents();
  }

  _bindDrawerEvents() {
    this.scrollEl.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.dataset.cat;
        this._renderContent();
      });
    });

    this.scrollEl.querySelectorAll('tr[data-preset-id]').forEach((row) => {
      row.addEventListener('click', () => {
        this.engine.applyPreset(row.dataset.presetId);
        this._setStatus(`Theme "${row.querySelector('.tm-row-name').textContent}" active.`);
        this._renderContent();
      });
    });

    const ornToggle = this.scrollEl.querySelector('#tm-qt-ornaments');
    if (ornToggle) {
      ornToggle.addEventListener('change', (e) => {
        this.engine.update({ bubbles: { ornamentsEnabled: e.target.checked } }, { recordUndo: false });
      });
    }

    this.scrollEl.querySelectorAll('tr[data-bubble-theme]').forEach((row) => {
      row.addEventListener('click', () => {
        this.engine.applyBubbleTheme(row.dataset.bubbleTheme);
        this._setStatus(`Bubble "${row.querySelector('.tm-row-name').textContent}" active.`);
        this._renderContent();
      });
    });

    this.scrollEl.querySelector('#tm-qt-fullwall').addEventListener('change', (e) => this.engine.setFullWallpaper(e.target.checked));
    this.scrollEl.querySelector('#tm-qt-wall').addEventListener('change', (e) => this.engine.setWallpaperVisible(e.target.checked));
    this.scrollEl.querySelector('#tm-qt-part').addEventListener('change', (e) => {
      this.engine.update({ particles: { preset: e.target.checked ? 'starlight' : 'off' } });
      this._renderContent();
    });
    this.scrollEl.querySelector('#tm-qt-sfx').addEventListener('change', (e) => {
      this.engine.update({ audio: { enabled: e.target.checked } });
      if (e.target.checked) this.engine.sfx.play('themeSwitch');
    });
    this.scrollEl.querySelector('#tm-qt-zen').addEventListener('change', (e) => {
      this.engine.update({ zenMode: e.target.checked }, { recordUndo: false });
    });
    this.scrollEl.querySelector('#tm-qt-hide-sb').addEventListener('change', (e) => {
      this.engine.update({ sidebarHidden: e.target.checked }, { recordUndo: false });
    });

    const mediaInput = this.scrollEl.querySelector('#tm-media-input');
    const dropzone = this.scrollEl.querySelector('#tm-dropzone');
    const handleFile = async (file) => {
      if (!file) return;
      this._setStatus('Saving to IndexedDB & extracting OKLCH palette...');
      try {
        await this.engine.loadWallpaperFile(file);
        this._setStatus(`Wallpaper "${file.name}" saved locally!`);
        this._renderContent();
      } catch (err) {
        this._setStatus(err.message);
      }
    };
    mediaInput.addEventListener('change', (e) => handleFile(e.target.files?.[0]));
    dropzone.addEventListener('dragover', (e) => e.preventDefault());
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      handleFile(e.dataTransfer.files?.[0]);
    });

    const clearBtn = this.scrollEl.querySelector('#tm-clear-media');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.engine.clearMedia();
        this._setStatus('Wallpaper media removed from IndexedDB.');
        this._renderContent();
      });
    }

    this.scrollEl.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.applyExtractedMood(btn.dataset.mood);
        this._renderContent();
      });
    });

    this.scrollEl.querySelector('#tm-focal-x').addEventListener('input', (e) => this.engine.update({ media: { focalX: parseInt(e.target.value, 10) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-focal-y').addEventListener('input', (e) => this.engine.update({ media: { focalY: parseInt(e.target.value, 10) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-media-zoom').addEventListener('input', (e) => this.engine.update({ media: { zoom: parseFloat(e.target.value) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-media-fit').addEventListener('change', (e) => this.engine.update({ media: { fit: e.target.value } }));
    this.scrollEl.querySelector('#tm-media-parallax').addEventListener('change', (e) => this.engine.update({ media: { parallax: e.target.checked } }, { recordUndo: false }));

    this.scrollEl.querySelector('#tm-sidebar-op').addEventListener('input', (e) => this.engine.update({ media: { sidebarOpacity: parseFloat(e.target.value) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-sidebar-blur').addEventListener('input', (e) => this.engine.update({ media: { sidebarBlur: parseInt(e.target.value, 10) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-fullwall-scrim').addEventListener('input', (e) => this.engine.update({ media: { fullwallScrim: parseFloat(e.target.value) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-open-fx').addEventListener('change', (e) => this.engine.update({ openingEffect: e.target.value, openingAnimation: true }));
    this.scrollEl.querySelector('#tm-typing-style').addEventListener('change', (e) => this.engine.update({ typingIndicatorStyle: e.target.value }));
    this.scrollEl.querySelector('#tm-comp-orn').addEventListener('change', (e) => this.engine.update({ composer: { syncOrnaments: e.target.checked } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-amb-preset').addEventListener('change', (e) => this.engine.update({ audio: { ambientPreset: e.target.value } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-amb-vol').addEventListener('input', (e) => this.engine.update({ audio: { ambientVolume: parseFloat(e.target.value) } }, { recordUndo: false }));
    this.scrollEl.querySelector('#tm-part-preset').addEventListener('change', (e) => {
      this.engine.update({ particles: { preset: e.target.value } });
      this._renderContent();
    });
    this.scrollEl.querySelector('#tm-sfx-pack').addEventListener('change', (e) => {
      this.engine.update({ audio: { pack: e.target.value } });
      this.engine.sfx.play('themeSwitch');
    });
    this.scrollEl.querySelector('#tm-welcome-text').addEventListener('input', (e) => this.engine.update({ welcomeGreeting: e.target.value }, { recordUndo: false }));
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    this.overlay.remove();
  }
}
