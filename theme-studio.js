/**
 * theme-studio.js — Wide 5-Tab Studio Modal (Zero-Lag, Zero-Blur, Trusted Types Safe)
 * Left-rail tabbed layout: Themes | Bubbles & Glass | Wallpaper | Effects & HUD | Audio & Greetings
 */

import { BUILT_IN_PRESETS, BUBBLE_THEME_PRESETS } from './theme-engine.js';
import { SOUND_PRESETS, GREETING_PACKS, playThemeSfx, playBootIntro } from './boot-vfx.js';

const STUDIO_STYLES = `
.tm-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.18s ease;
  font-family: var(--theme-font-ui, Inter, system-ui, -apple-system, sans-serif);
}
.tm-drawer-overlay[data-open="true"] {
  pointer-events: auto;
  opacity: 1;
}
.tm-scrim-click {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 14, 0.72);
}
.tm-modal {
  position: relative;
  z-index: 2;
  width: min(920px, 92vw);
  height: min(650px, 86vh);
  background: var(--theme-modal-bg, rgba(12, 14, 22, 0.97));
  color: var(--theme-text-primary, #f1f5f9);
  border: 1px solid var(--theme-border-strong, rgba(239, 51, 64, 0.45));
  border-radius: 18px;
  box-shadow: 0 24px 72px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform: translateY(10px) scale(0.985);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.tm-drawer-overlay[data-open="true"] .tm-modal {
  transform: translateY(0) scale(1);
}
.tm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 18px;
  background: rgba(255, 255, 255, 0.025);
  border-bottom: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.16));
  flex-shrink: 0;
}
.tm-title { display: flex; align-items: center; gap: 10px; }
.tm-title strong { font-size: 14.5px; letter-spacing: 0.02em; }
.tm-badge {
  font-size: 11px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--theme-accent-glow, rgba(239, 51, 64, 0.24));
  border: 1px solid var(--theme-border-strong, rgba(239, 51, 64, 0.48));
  color: #ffffff;
  font-weight: 600;
}
.tm-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}
.tm-rail {
  width: 186px;
  flex-shrink: 0;
  padding: 12px 10px;
  border-right: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.14));
  background: rgba(0, 0, 0, 0.22);
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.tm-nav-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--theme-text-secondary, #cbd5e1);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.tm-nav-btn:hover { background: rgba(255, 255, 255, 0.06); color: #ffffff; }
.tm-nav-btn[data-active="true"] {
  background: var(--theme-accent-glow, rgba(239, 51, 64, 0.22));
  border-color: var(--theme-border-strong, rgba(239, 51, 64, 0.5));
  color: #ffffff;
}
.tm-nav-count {
  font-size: 10.5px;
  opacity: 0.72;
  font-weight: 500;
}
.tm-rail-sep {
  margin: auto 4px 4px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 10.5px;
  color: var(--theme-text-muted, #94a3b8);
  line-height: 1.5;
}
.tm-pane {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tm-pane::-webkit-scrollbar { width: 6px; }
.tm-pane::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.28); border-radius: 999px; }
.tm-sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.tm-sec-head h3 {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
  color: #ffffff;
}
.tm-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.tm-pill {
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: var(--theme-text-secondary, #cbd5e1);
}
.tm-pill:hover { border-color: var(--theme-primary-accent, #ef3340); color: #ffffff; }
.tm-pill[data-active="true"] {
  background: var(--theme-primary-accent, #ef3340);
  border-color: var(--theme-primary-accent, #ef3340);
  color: #090a0d;
}
.tm-theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 10px;
}
.tm-theme-card {
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: rgba(255, 255, 255, 0.03);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease;
  text-align: left;
  padding: 0;
  color: inherit;
}
.tm-theme-card:hover { transform: translateY(-2px); border-color: rgba(255, 255, 255, 0.3); }
.tm-theme-card[data-selected="true"] {
  border-color: var(--theme-primary-accent, #ef3340);
  box-shadow: 0 0 0 1px var(--theme-primary-accent, #ef3340), 0 8px 20px rgba(0, 0, 0, 0.35);
}
.tm-theme-banner {
  height: 54px;
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 6px 8px;
}
.tm-live-tag {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
}
.tm-check-dot {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--theme-primary-accent, #ef3340);
  color: #090a0d;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.tm-theme-meta { padding: 8px 10px 9px; }
.tm-theme-meta strong { display: block; font-size: 12px; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tm-theme-meta span { display: block; font-size: 10.5px; color: var(--theme-text-muted, #94a3b8); margin-top: 2px; }
.tm-bubble-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 8px;
}
.tm-bubble-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.03);
  cursor: pointer;
  color: inherit;
  text-align: left;
}
.tm-bubble-card:hover { background: rgba(255, 255, 255, 0.07); }
.tm-bubble-card[data-selected="true"] {
  border-color: var(--theme-primary-accent, #ef3340);
  background: var(--theme-accent-glow, rgba(239, 51, 64, 0.18));
}
.tm-bubble-ico {
  width: 34px;
  height: 22px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  flex-shrink: 0;
}
.tm-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 12px;
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
}
.tm-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.tm-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.tm-toggle-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12px;
  cursor: pointer;
}
.tm-switch {
  appearance: none;
  width: 34px;
  height: 18px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.30);
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease;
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
  transition: transform 0.15s ease;
}
.tm-switch:checked { background: var(--theme-primary-accent, #ef3340); }
.tm-switch:checked::after { transform: translateX(16px); }
.tm-field { display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
.tm-field-row { display: flex; justify-content: space-between; align-items: center; color: var(--theme-text-secondary, #cbd5e1); }
.tm-range { width: 100%; accent-color: var(--theme-primary-accent, #ef3340); cursor: pointer; }
.tm-select, .tm-input {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(0, 0, 0, 0.36);
  color: #f8fafc;
  font-size: 12px;
}
.tm-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.tm-btn:hover { border-color: var(--theme-primary-accent, #ef3340); background: rgba(255, 255, 255, 0.10); }
.tm-btn-primary {
  background: var(--theme-primary-accent, #ef3340);
  border-color: var(--theme-primary-accent, #ef3340);
  color: #090a0d;
}
.tm-dropzone {
  border: 1.5px dashed var(--theme-border-strong, rgba(239, 51, 64, 0.45));
  border-radius: 12px;
  padding: 18px 14px;
  text-align: center;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.02);
  font-size: 12px;
}
.tm-dropzone:hover { background: rgba(255, 255, 255, 0.05); }
.tm-footer {
  padding: 10px 18px;
  border-top: 1px solid var(--theme-border-subtle, rgba(148, 163, 184, 0.14));
  background: rgba(0, 0, 0, 0.24);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-shrink: 0;
}
.tm-status { font-size: 11.5px; color: var(--theme-text-muted, #94a3b8); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 720px) {
  .tm-body { flex-direction: column; }
  .tm-rail { width: 100%; flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid rgba(255,255,255,0.12); }
  .tm-rail-sep { display: none; }
  .tm-grid-2, .tm-grid-3 { grid-template-columns: 1fr; }
}
`;

let _ttPolicy = null;
let _ttInitTried = false;
function setSafeHTML(el, html) {
  if (!_ttInitTried) {
    _ttInitTried = true;
    if (typeof window !== 'undefined' && window.trustedTypes?.createPolicy) {
      try { _ttPolicy = window.trustedTypes.createPolicy('ag-theme-mod', { createHTML: (v) => v }); }
      catch { _ttPolicy = window.trustedTypes.defaultPolicy || null; }
    }
  }
  el.innerHTML = _ttPolicy?.createHTML ? _ttPolicy.createHTML(html) : html;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export class ThemeStudio {
  constructor(engine) {
    this.engine = engine;
    this.isOpen = false;
    this.activeTab = 'themes';
    this.activeCategory = 'all';
    this.statusMessage = `${BUILT_IN_PRESETS.length} Themes & ${BUBBLE_THEME_PRESETS.length} Bubble Styles ready.`;
    this._injectStyles();
    this._buildModal();
  }

  _injectStyles() {
    let style = document.getElementById('theme-mod-drawer-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'theme-mod-drawer-styles';
      document.head.appendChild(style);
    }
    style.textContent = STUDIO_STYLES;
  }

  _buildModal() {
    document.querySelectorAll('.tm-drawer-overlay').forEach((n) => n.remove());
    this.overlay = document.createElement('div');
    this.overlay.className = 'tm-drawer-overlay';
    this.overlay.setAttribute('data-open', 'false');

    setSafeHTML(this.overlay, `
      <div class="tm-scrim-click" id="tm-scrim"></div>
      <div class="tm-modal" role="dialog" aria-label="Ultimate Theme Studio">
        <div class="tm-header">
          <div class="tm-title">
            <strong>✦ Ultimate Theme Studio</strong>
            <span class="tm-badge" id="tm-active-badge">Theme</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#cbd5e1;cursor:pointer;">
              <span>Mod</span>
              <input type="checkbox" class="tm-switch" id="tm-master-switch" />
            </label>
            <button class="tm-btn" id="tm-close-btn" style="padding:4px 10px;" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="tm-body">
          <nav class="tm-rail" id="tm-rail">
            <button type="button" class="tm-nav-btn" data-tab="themes"><span>🎨 Themes</span><span class="tm-nav-count">${BUILT_IN_PRESETS.length}</span></button>
            <button type="button" class="tm-nav-btn" data-tab="bubbles"><span>💬 Bubbles &amp; Glass</span><span class="tm-nav-count">${BUBBLE_THEME_PRESETS.length}</span></button>
            <button type="button" class="tm-nav-btn" data-tab="wallpaper"><span>🖼️ Wallpaper</span><span class="tm-nav-count">4K</span></button>
            <button type="button" class="tm-nav-btn" data-tab="effects"><span>✨ Effects &amp; HUD</span><span class="tm-nav-count">VFX</span></button>
            <button type="button" class="tm-nav-btn" data-tab="audio"><span>🔊 Audio &amp; Text</span><span class="tm-nav-count">SFX</span></button>
            <div class="tm-rail-sep">
              <div style="margin-bottom:10px;padding:8px 9px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);color:#cbd5e1;font-size:10.5px;line-height:1.45;">
                <strong style="color:#f8fafc;">✨ Custom via Chat</strong><br>
                You can also customize themes, intro VFX, or UI directly by prompting Antigravity in chat!
              </div>
              <strong>Shortcuts</strong><br>
              Alt+T · Studio<br>
              Alt+Shift+Z · Zen<br>
              Alt+Shift+B · Sidebar
            </div>
          </nav>
          <section class="tm-pane" id="tm-pane"></section>
        </div>
        <div class="tm-footer">
          <span class="tm-status" id="tm-status"></span>
          <div style="display:flex;gap:8px;flex-shrink:0;">
            <button class="tm-btn" id="tm-undo-btn">Undo</button>
            <button class="tm-btn" id="tm-reset-btn">Reset</button>
          </div>
        </div>
      </div>
    `);

    document.body.appendChild(this.overlay);
    this.paneEl = this.overlay.querySelector('#tm-pane');
    this.statusEl = this.overlay.querySelector('#tm-status');
    this.badgeEl = this.overlay.querySelector('#tm-active-badge');
    this.masterSwitch = this.overlay.querySelector('#tm-master-switch');

    this.overlay.querySelector('#tm-scrim').addEventListener('click', () => this.close());
    this.overlay.querySelector('#tm-close-btn').addEventListener('click', () => this.close());
    this.masterSwitch.addEventListener('change', (e) => {
      this.engine.setEnabled(e.target.checked);
      this._setStatus(e.target.checked ? 'Theme Mod enabled.' : 'Theme Mod disabled.');
    });
    this.overlay.querySelector('#tm-undo-btn').addEventListener('click', () => {
      const ok = this.engine.undo();
      this._setStatus(ok ? 'Undo applied.' : 'Nothing to undo.');
      this._renderTab();
    });
    this.overlay.querySelector('#tm-reset-btn').addEventListener('click', () => {
      this.engine.resetDefault();
      this._setStatus('Reset to default theme.');
      this._renderTab();
    });
    this.overlay.querySelectorAll('.tm-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this._renderTab();
      });
    });

    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    };
    window.addEventListener('keydown', this._onKeyDown);
  }

  open() {
    this.isOpen = true;
    this.overlay.setAttribute('data-open', 'true');
    this._renderTab();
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

  _syncHeader() {
    const s = this.engine.getState();
    this.masterSwitch.checked = Boolean(s.enabled);
    this.statusEl.textContent = this.statusMessage;
    const preset = BUILT_IN_PRESETS.find((p) => p.id === s.presetId);
    this.badgeEl.textContent = preset ? preset.name : 'Custom Theme';
    this.overlay.querySelectorAll('.tm-nav-btn').forEach((b) => {
      b.setAttribute('data-active', String(b.dataset.tab === this.activeTab));
    });
  }

  _renderTab() {
    this._syncHeader();
    const s = this.engine.getState();

    if (this.activeTab === 'themes') this._renderThemesTab(s);
    else if (this.activeTab === 'bubbles') this._renderBubblesTab(s);
    else if (this.activeTab === 'wallpaper') this._renderWallpaperTab(s);
    else if (this.activeTab === 'effects') this._renderEffectsTab(s);
    else this._renderAudioTab(s);
  }

  _renderThemesTab(s) {
    const userList = Array.isArray(this.engine.userPresets) ? this.engine.userPresets : [];
    const allList = [...userList, ...BUILT_IN_PRESETS];
    const cats = [
      ['all', 'All'],
      ...(userList.length ? [['custom', `Custom (${userList.length})`]] : []),
      ['live', 'Live 4K'],
      ['fantasy', 'Fantasy'],
      ['cyber', 'Cyber'],
      ['dark', 'Dark'],
      ['light', 'Light']
    ];
    const list = this.activeCategory === 'all'
      ? allList
      : this.activeCategory === 'custom'
      ? userList
      : this.activeCategory === 'live'
      ? allList.filter((p) => Boolean(p.bundledVideo || p.mediaKind === 'video'))
      : BUILT_IN_PRESETS.filter((p) => p.category === this.activeCategory);

    setSafeHTML(this.paneEl, `
      <div class="tm-sec-head">
        <h3>Main Themes (${list.length}/${allList.length})</h3>
        <div class="tm-pills">
          ${cats.map(([id, lbl]) => `<button type="button" class="tm-pill" data-cat="${id}" data-active="${this.activeCategory === id}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div class="tm-theme-grid">
        ${list.map((p) => `
          <button type="button" class="tm-theme-card" data-preset-id="${escapeHtml(p.id)}" data-selected="${s.presetId === p.id}">
            <div class="tm-theme-banner" style="background:${escapeHtml(p.previewGradient)};">
              ${p.isCustom ? `<span class="tm-live-tag">${p.mediaKind === 'video' ? 'CUSTOM LIVE' : 'CUSTOM'}</span>` : (p.bundledVideo ? '<span class="tm-live-tag">LIVE 4K</span>' : '<span></span>')}
              <span style="display:flex;align-items:center;gap:4px;">
                ${s.presetId === p.id ? '<span class="tm-check-dot">✓</span>' : ''}
                ${p.isCustom ? `<span class="tm-del-preset" data-del-id="${escapeHtml(p.id)}" title="Delete custom theme" style="width:18px;height:18px;border-radius:999px;background:rgba(0,0,0,0.65);color:#fff;font-size:10px;display:inline-flex;align-items:center;justify-content:center;">✕</span>` : ''}
              </span>
            </div>
            <div class="tm-theme-meta">
              <strong>${escapeHtml(p.name)}</strong>
              <span>${escapeHtml(p.tag)}</span>
            </div>
          </button>
        `).join('')}
      </div>
    `);

    this.paneEl.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.dataset.cat;
        this._renderTab();
      });
    });
    this.paneEl.querySelectorAll('[data-del-id]').forEach((delBtn) => {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.deleteUserPreset(delBtn.dataset.delId);
        this._setStatus('Custom theme deleted.');
        this._renderTab();
      });
    });
    this.paneEl.querySelectorAll('[data-preset-id]').forEach((card) => {
      card.addEventListener('click', () => {
        this.engine.applyPreset(card.dataset.presetId);
        this._setStatus(`Theme "${card.querySelector('strong').textContent}" active.`);
        this._renderTab();
      });
    });
  }

  _renderBubblesTab(s) {
    setSafeHTML(this.paneEl, `
      <div class="tm-card">
        <div class="tm-sec-head"><h3>Glass &amp; Transparency</h3></div>
        <div class="tm-grid-2">
          <label class="tm-field">
            <div class="tm-field-row"><span>Sidebar Opacity</span><strong id="tm-val-sb-op">${Math.round((s.media.sidebarOpacity ?? 0.22) * 100)}%</strong></div>
            <input class="tm-range" type="range" id="tm-sidebar-op" min="0" max="0.85" step="0.02" value="${s.media.sidebarOpacity ?? 0.22}" />
          </label>
          <label class="tm-field">
            <div class="tm-field-row"><span>Panel Opacity (Bubbles &amp; Composer)</span><strong id="tm-val-panel-op">${Math.round((s.panelOpacity ?? 0.85) * 100)}%</strong></div>
            <input class="tm-range" type="range" id="tm-panel-op" min="0" max="1" step="0.02" value="${s.panelOpacity ?? 0.85}" />
          </label>
        </div>
        <div class="tm-grid-2">
          <label class="tm-toggle-box">
            <span>Corner Ornaments</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-ornaments" ${s.bubbles.ornamentsEnabled ? 'checked' : ''} />
          </label>
          <label class="tm-toggle-box">
            <span>Sync Composer Ornaments</span>
            <input type="checkbox" class="tm-switch" id="tm-comp-orn" ${s.composer.syncOrnaments ? 'checked' : ''} />
          </label>
        </div>
      </div>

      <div class="tm-sec-head"><h3>Chat Bubble Themes (${BUBBLE_THEME_PRESETS.length} Styles)</h3></div>
      <div class="tm-bubble-grid">
        ${BUBBLE_THEME_PRESETS.map((b) => `
          <button type="button" class="tm-bubble-card" data-bubble-theme="${escapeHtml(b.id)}" data-selected="${s.bubbles.themeId === b.id}">
            <span class="tm-bubble-ico" style="${escapeHtml(b.previewCss)}">${escapeHtml(b.badge)}</span>
            <div style="min-width:0;flex:1;">
              <strong style="display:block;font-size:12px;">${escapeHtml(b.name)}</strong>
              <span style="display:block;font-size:10.5px;color:var(--theme-text-muted);">${escapeHtml(b.tag)}</span>
            </div>
            ${s.bubbles.themeId === b.id ? '<span class="tm-check-dot">✓</span>' : ''}
          </button>
        `).join('')}
      </div>
    `);

    const sbVal = this.paneEl.querySelector('#tm-val-sb-op');
    this.paneEl.querySelector('#tm-sidebar-op').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      sbVal.textContent = `${Math.round(v * 100)}%`;
      this.engine.update({ media: { sidebarOpacity: v } }, { recordUndo: false });
    });
    const pnVal = this.paneEl.querySelector('#tm-val-panel-op');
    this.paneEl.querySelector('#tm-panel-op').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      pnVal.textContent = `${Math.round(v * 100)}%`;
      this.engine.update({ panelOpacity: v }, { recordUndo: false });
    });
    this.paneEl.querySelector('#tm-qt-ornaments').addEventListener('change', (e) => {
      this.engine.update({ bubbles: { ornamentsEnabled: e.target.checked } }, { recordUndo: false });
    });
    this.paneEl.querySelector('#tm-comp-orn').addEventListener('change', (e) => {
      this.engine.update({ composer: { syncOrnaments: e.target.checked } }, { recordUndo: false });
    });
    this.paneEl.querySelectorAll('[data-bubble-theme]').forEach((card) => {
      card.addEventListener('click', () => {
        this.engine.applyBubbleTheme(card.dataset.bubbleTheme);
        this._setStatus(`Bubble "${card.querySelector('strong').textContent}" active.`);
        this._renderTab();
      });
    });
  }

  _renderWallpaperTab(s) {
    setSafeHTML(this.paneEl, `
      <div class="tm-card">
        <div class="tm-sec-head">
          <h3>Custom Photo / Video Wallpaper</h3>
          ${s.media.type !== 'none' ? '<button type="button" class="tm-btn" id="tm-clear-media">Remove Media</button>' : ''}
        </div>
        <label class="tm-dropzone" id="tm-dropzone">
          <input type="file" id="tm-media-input" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" style="display:none;" />
          <strong>${s.media.type !== 'none' ? `Active Media (${s.media.type.toUpperCase()}) — Click to Replace` : 'Drop Photo or MP4/WEBM Video Here (Click to Browse)'}</strong>
          <div style="font-size:11px;color:var(--theme-text-muted);margin-top:4px;">Saved locally in IndexedDB · Automatic OKLCH adaptive color palette</div>
        </label>
        <div class="tm-grid-2">
          ${[
            ['vibrant-neon', 'Vibrant Neon'],
            ['deep-oled', 'Deep OLED'],
            ['soft-pastel', 'Soft Pastel'],
            ['daylight-frost', 'Daylight Frost']
          ].map(([m, lbl]) => `<button type="button" class="tm-btn ${s.media.mood === m ? 'tm-btn-primary' : ''}" data-mood="${m}">${lbl}</button>`).join('')}
        </div>
      </div>

      <div class="tm-card">
        <div class="tm-grid-3">
          <label class="tm-toggle-box"><span>Full Wallpaper</span><input type="checkbox" class="tm-switch" id="tm-qt-fullwall" ${s.media.fullWallpaper ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Show Media</span><input type="checkbox" class="tm-switch" id="tm-qt-wall" ${s.media.enabled ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Parallax</span><input type="checkbox" class="tm-switch" id="tm-media-parallax" ${s.media.parallax ? 'checked' : ''} /></label>
        </div>
        <div class="tm-grid-2">
          <label class="tm-field">
            <div class="tm-field-row"><span>Dim Scrim</span><strong id="tm-val-scrim">${Math.round((s.media.fullwallScrim ?? 0.08) * 100)}%</strong></div>
            <input class="tm-range" type="range" id="tm-fullwall-scrim" min="0" max="0.65" step="0.02" value="${s.media.fullwallScrim ?? 0.08}" />
          </label>
          <label class="tm-field">
            <div class="tm-field-row"><span>Zoom</span><strong id="tm-val-zoom">${Math.round((s.media.zoom ?? 1.02) * 100)}%</strong></div>
            <input class="tm-range" type="range" id="tm-media-zoom" min="1" max="1.4" step="0.02" value="${s.media.zoom ?? 1.02}" />
          </label>
          <label class="tm-field">
            <div class="tm-field-row"><span>Focal X</span><strong id="tm-val-fx">${s.media.focalX ?? 50}%</strong></div>
            <input class="tm-range" type="range" id="tm-focal-x" min="0" max="100" step="1" value="${s.media.focalX ?? 50}" />
          </label>
          <label class="tm-field">
            <div class="tm-field-row"><span>Focal Y</span><strong id="tm-val-fy">${s.media.focalY ?? 50}%</strong></div>
            <input class="tm-range" type="range" id="tm-focal-y" min="0" max="100" step="1" value="${s.media.focalY ?? 50}" />
          </label>
        </div>
      </div>
    `);

    const handleFile = async (file) => {
      if (!file) return;
      this._setStatus('Saving wallpaper & extracting OKLCH palette...');
      try {
        await this.engine.loadWallpaperFile(file);
        this._setStatus(`Wallpaper "${file.name}" saved locally!`);
        this._renderTab();
      } catch (err) { this._setStatus(err.message); }
    };
    this.paneEl.querySelector('#tm-media-input').addEventListener('change', (e) => handleFile(e.target.files?.[0]));
    const dz = this.paneEl.querySelector('#tm-dropzone');
    dz.addEventListener('dragover', (e) => e.preventDefault());
    dz.addEventListener('drop', (e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); });
    this.paneEl.querySelector('#tm-clear-media')?.addEventListener('click', () => {
      this.engine.clearMedia();
      this._setStatus('Wallpaper removed.');
      this._renderTab();
    });
    this.paneEl.querySelectorAll('[data-mood]').forEach((b) => {
      b.addEventListener('click', () => { this.engine.applyExtractedMood(b.dataset.mood); this._renderTab(); });
    });
    this.paneEl.querySelector('#tm-qt-fullwall').addEventListener('change', (e) => this.engine.setFullWallpaper(e.target.checked));
    this.paneEl.querySelector('#tm-qt-wall').addEventListener('change', (e) => this.engine.setWallpaperVisible(e.target.checked));
    this.paneEl.querySelector('#tm-media-parallax').addEventListener('change', (e) => this.engine.update({ media: { parallax: e.target.checked } }, { recordUndo: false }));

    const bindRange = (sel, valSel, fmt, fn) => {
      const vEl = this.paneEl.querySelector(valSel);
      this.paneEl.querySelector(sel).addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        vEl.textContent = fmt(v);
        fn(v);
      });
    };
    bindRange('#tm-fullwall-scrim', '#tm-val-scrim', (v) => `${Math.round(v * 100)}%`, (v) => this.engine.update({ media: { fullwallScrim: v } }, { recordUndo: false }));
    bindRange('#tm-media-zoom', '#tm-val-zoom', (v) => `${Math.round(v * 100)}%`, (v) => this.engine.update({ media: { zoom: v } }, { recordUndo: false }));
    bindRange('#tm-focal-x', '#tm-val-fx', (v) => `${Math.round(v)}%`, (v) => this.engine.update({ media: { focalX: Math.round(v) } }, { recordUndo: false }));
    bindRange('#tm-focal-y', '#tm-val-fy', (v) => `${Math.round(v)}%`, (v) => this.engine.update({ media: { focalY: Math.round(v) } }, { recordUndo: false }));
  }

  _renderEffectsTab(s) {
    setSafeHTML(this.paneEl, `
      <div class="tm-card">
        <div class="tm-sec-head">
          <h3>Boot Splash Intro</h3>
          <button type="button" class="tm-btn tm-btn-primary" id="tm-replay-boot">▶ Replay Boot Intro</button>
        </div>
        <div class="tm-grid-2">
          <label class="tm-toggle-box"><span>Boot Intro &amp; Auto-Replay on Close</span><input type="checkbox" class="tm-switch" id="tm-boot-intro" ${s.openingAnimation ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Breathing Lantern Glow (AI Thinking)</span><input type="checkbox" class="tm-switch" id="tm-breathe-glow" ${s.breathingGlow !== false ? 'checked' : ''} /></label>
        </div>
      </div>

      <div class="tm-card">
        <div class="tm-sec-head"><h3>HUD, Particles &amp; Layout</h3></div>
        <div class="tm-grid-2">
          <label class="tm-toggle-box"><span>Composer Usage Quota HUD</span><input type="checkbox" class="tm-switch" id="tm-usage-hud" ${s.usageHud !== false ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Ambient Particles</span><input type="checkbox" class="tm-switch" id="tm-qt-part" ${s.particles.preset !== 'off' ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Zen Mode (Alt+Shift+Z)</span><input type="checkbox" class="tm-switch" id="tm-qt-zen" ${s.zenMode ? 'checked' : ''} /></label>
          <label class="tm-toggle-box"><span>Hide Sidebar (Alt+Shift+B)</span><input type="checkbox" class="tm-switch" id="tm-qt-hide-sb" ${s.sidebarHidden ? 'checked' : ''} /></label>
        </div>
        <label class="tm-field">
          <div class="tm-field-row"><span>Particle Style</span></div>
          <select class="tm-select" id="tm-part-preset">
            <option value="off" ${s.particles.preset === 'off' ? 'selected' : ''}>Off</option>
            <option value="starlight" ${s.particles.preset === 'starlight' ? 'selected' : ''}>Starlight</option>
            <option value="sakura" ${s.particles.preset === 'sakura' ? 'selected' : ''}>Sakura Petals</option>
            <option value="fireflies" ${s.particles.preset === 'fireflies' ? 'selected' : ''}>Fireflies</option>
            <option value="matrix" ${s.particles.preset === 'matrix' ? 'selected' : ''}>Matrix Sparks</option>
            <option value="snow" ${s.particles.preset === 'snow' ? 'selected' : ''}>Gentle Snow</option>
          </select>
        </label>
      </div>
    `);

    this.paneEl.querySelector('#tm-replay-boot').addEventListener('click', () => {
      this.close();
      playBootIntro(this.engine, { forceReplay: true });
    });
    this.paneEl.querySelector('#tm-boot-intro').addEventListener('change', (e) => this.engine.update({ openingAnimation: e.target.checked }, { recordUndo: false }));
    this.paneEl.querySelector('#tm-breathe-glow').addEventListener('change', (e) => this.engine.update({ breathingGlow: e.target.checked }, { recordUndo: false }));
    this.paneEl.querySelector('#tm-usage-hud').addEventListener('change', (e) => {
      this.engine.update({ usageHud: e.target.checked }, { recordUndo: false });
      window.__AG_ULTIMATE_USAGE_API__?.refresh?.();
    });
    this.paneEl.querySelector('#tm-qt-part').addEventListener('change', (e) => {
      this.engine.update({ particles: { preset: e.target.checked ? 'starlight' : 'off' } }, { recordUndo: false });
      this.paneEl.querySelector('#tm-part-preset').value = e.target.checked ? 'starlight' : 'off';
    });
    this.paneEl.querySelector('#tm-part-preset').addEventListener('change', (e) => {
      this.engine.update({ particles: { preset: e.target.value } }, { recordUndo: false });
      this.paneEl.querySelector('#tm-qt-part').checked = e.target.value !== 'off';
    });
    this.paneEl.querySelector('#tm-qt-zen').addEventListener('change', (e) => this.engine.update({ zenMode: e.target.checked }, { recordUndo: false }));
    this.paneEl.querySelector('#tm-qt-hide-sb').addEventListener('change', (e) => this.engine.update({ sidebarHidden: e.target.checked }, { recordUndo: false }));
  }

  _renderAudioTab(s) {
    setSafeHTML(this.paneEl, `
      <div class="tm-card">
        <div class="tm-sec-head">
          <h3>Task Completion SFX (Click to Preview)</h3>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
            <span>Sound FX</span>
            <input type="checkbox" class="tm-switch" id="tm-qt-sfx" ${s.audio.enabled ? 'checked' : ''} />
          </label>
        </div>
        <div class="tm-pills">
          ${SOUND_PRESETS.map(([id, lbl]) => `<button type="button" class="tm-pill" data-sfx-preset="${id}" data-active="${(s.taskSoundPreset || 'auto') === id}">${lbl}</button>`).join('')}
        </div>
        <div class="tm-grid-2">
          <label class="tm-field">
            <div class="tm-field-row"><span>Ambient Soundscape</span></div>
            <select class="tm-select" id="tm-amb-preset">
              <option value="off" ${(s.audio.ambientPreset || 'off') === 'off' ? 'selected' : ''}>Off</option>
              <option value="gentle-rain" ${s.audio.ambientPreset === 'gentle-rain' ? 'selected' : ''}>Gentle Rain</option>
              <option value="night-wind" ${s.audio.ambientPreset === 'night-wind' ? 'selected' : ''}>Night Wind</option>
              <option value="lofi-hum" ${s.audio.ambientPreset === 'lofi-hum' ? 'selected' : ''}>Lo-Fi Warm Hum</option>
            </select>
          </label>
          <label class="tm-field">
            <div class="tm-field-row"><span>Ambient Volume</span><strong id="tm-val-amb">${Math.round((s.audio.ambientVolume ?? 0.22) * 100)}%</strong></div>
            <input class="tm-range" type="range" id="tm-amb-vol" min="0" max="0.8" step="0.02" value="${s.audio.ambientVolume ?? 0.22}" />
          </label>
        </div>
      </div>

      <div class="tm-card">
        <div class="tm-sec-head"><h3>Greeting Packs (1-Click Load)</h3></div>
        <div class="tm-pills">
          ${[
            ['moonlit', '🌕 Moonlit Torii'],
            ['crimson', '⛩️ Crimson Forest'],
            ['yozakura', '🌸 Yozakura'],
            ['samurai', '⚔️ Samurai'],
            ['lofi', '☕ Lo-fi Chill'],
            ['focus', '🚀 Focus Mode'],
            ['midnight', '🌙 Midnight']
          ].map(([id, lbl]) => `<button type="button" class="tm-pill" data-gpack="${id}">${lbl}</button>`).join('')}
        </div>
        <label class="tm-field">
          <div class="tm-field-row"><span>Active Welcome Greeting</span></div>
          <input class="tm-input" type="text" id="tm-welcome-text" value="${escapeHtml(s.welcomeGreeting || '')}" />
        </label>
      </div>
    `);

    this.paneEl.querySelector('#tm-qt-sfx').addEventListener('change', (e) => {
      this.engine.update({ audio: { enabled: e.target.checked } }, { recordUndo: false });
    });
    this.paneEl.querySelectorAll('[data-sfx-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sfxPreset;
        this.engine.update({ taskSoundPreset: id, audio: { enabled: true } }, { recordUndo: false });
        const st = this.engine.getState();
        const kind = id === 'auto'
          ? (st.presetId === 'samurai-sunset' ? 'complete' : st.presetId === 'yozakura-garden' ? 'sakura-complete' : st.presetId === 'crimson-forest' ? 'crimson-shrine' : 'moonlit-bell')
          : id;
        playThemeSfx(kind, 80);
        this._renderTab();
      });
    });
    this.paneEl.querySelector('#tm-amb-preset').addEventListener('change', (e) => this.engine.update({ audio: { ambientPreset: e.target.value } }, { recordUndo: false }));
    const ambVal = this.paneEl.querySelector('#tm-val-amb');
    this.paneEl.querySelector('#tm-amb-vol').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      ambVal.textContent = `${Math.round(v * 100)}%`;
      this.engine.update({ audio: { ambientVolume: v } }, { recordUndo: false });
    });
    this.paneEl.querySelectorAll('[data-gpack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pack = GREETING_PACKS[btn.dataset.gpack];
        if (!pack) return;
        this.engine.update({ customGreetings: pack, welcomeGreeting: pack[0] }, { recordUndo: false });
        this.paneEl.querySelector('#tm-welcome-text').value = pack[0];
        this._setStatus(`Loaded ${btn.textContent.trim()} (${pack.length} greetings)`);
      });
    });
    this.paneEl.querySelector('#tm-welcome-text').addEventListener('input', (e) => {
      this.engine.update({ welcomeGreeting: e.target.value }, { recordUndo: false });
    });
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    this.overlay.remove();
  }
}
