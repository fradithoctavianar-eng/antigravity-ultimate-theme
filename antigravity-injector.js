/**
 * antigravity-injector.js
 * Injected directly into Antigravity Desktop (Electron/Chromium renderer).
 * Bridges Antigravity's native DOM to Ultimate Custom Theme Engine & Theme Studio.
 */

import { ThemeEngine } from './theme-engine.js';
import { ThemeStudio } from './theme-studio.js';

const BRIDGE_CSS = `
/* Ensure Antigravity root containers stay transparent when Theme Mod is active */
[data-theme-engine="active"] html,
[data-theme-engine="active"] body,
[data-theme-engine="active"] #root,
[data-theme-engine="active"] #app,
[data-theme-engine="active"] #react-app,
[data-theme-engine="active"] .agy-shell,
[data-theme-engine="active"] .monaco-workbench {
  background: transparent !important;
  background-color: transparent !important;
}

/* Keep Antigravity UI above wallpaper (z-index 0), scrim (1), and particles (2) */
[data-theme-engine="active"] #root,
[data-theme-engine="active"] #app,
[data-theme-engine="active"] #react-app,
[data-theme-engine="active"] .agy-shell,
[data-theme-engine="active"] .monaco-workbench {
  position: relative;
  z-index: 3;
}

/* Floating quick launcher pill inside Antigravity (always accessible) */
#ag-theme-mod-fab {
  position: fixed;
  bottom: 14px;
  left: 14px;
  z-index: 9980;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  font-family: var(--theme-font-ui, Inter, system-ui, sans-serif);
  font-size: 12px;
  font-weight: 700;
  color: #f8fafc;
  background: rgba(15, 23, 42, 0.88);
  border: 1px solid var(--theme-border-strong, rgba(56, 189, 248, 0.55));
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
}
#ag-theme-mod-fab:hover {
  transform: translateY(-1px);
  border-color: var(--theme-primary-accent, #38bdf8);
  background: rgba(15, 23, 42, 0.90);
}
#ag-theme-mod-fab .ag-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--theme-primary-accent, #38bdf8);
  box-shadow: 0 0 8px var(--theme-primary-accent, #38bdf8);
}
[data-theme-engine="off"] #ag-theme-mod-fab .ag-dot {
  background: #64748b;
  box-shadow: none;
}
`;

function injectBridgeStyles() {
  if (document.getElementById('ag-theme-bridge-css')) return;
  const style = document.createElement('style');
  style.id = 'ag-theme-bridge-css';
  style.textContent = BRIDGE_CSS;
  document.head.appendChild(style);
}

/**
 * Heuristically tags Antigravity's native DOM elements with our theme classes
 * so Full Wallpaper, Transparent Sidebar, Bubble Ornaments, & Composer Ornaments
 * apply automatically even across Antigravity UI updates.
 */
function tagAntigravityDOM() {
  // 1. Sidebar / Left Navigation (Antigravity 2.0 + Monaco IDEs)
  const sidebarCandidates = document.querySelectorAll(
    '[data-testid="sidebar-split"] > :first-child, aside, nav[aria-label], [class*="sidebar" i], [class*="Sidebar"], [data-testid*="sidebar" i], .part.sidebar'
  );
  sidebarCandidates.forEach((el) => {
    if (el.closest('.tm-drawer-overlay')) return;
    const rect = el.getBoundingClientRect();
    if (rect.width >= 140 && rect.width <= 420 && rect.height >= 300 && rect.left <= 60) {
      el.classList.add('theme-sidebar');
    }
  });

  // 2. Composer / Prompt Input Box (Antigravity 2.0 .surface-composer + generic)
  const inputCandidates = document.querySelectorAll(
    '.surface-composer, .surface-composer-card, textarea, [contenteditable="true"][role="textbox"], [data-testid*="composer" i], [class*="composer" i]'
  );
  inputCandidates.forEach((el) => {
    if (el.closest('.tm-drawer-overlay')) return;
    const box = el.matches('.surface-composer, .surface-composer-card')
      ? el
      : (el.closest('.surface-composer, form, [class*="composer" i], [class*="input" i], [class*="prompt" i]') || el.parentElement);
    if (box && !box.closest('.tm-drawer-overlay') && box.getBoundingClientRect().width > 240) {
      box.classList.add('theme-composer-box');
    }
  });

  // 3. Chat Message Bubbles (Antigravity 2.0 [data-testid="agent-response"] + generic)
  const msgCandidates = document.querySelectorAll(
    '[data-testid="agent-response"], [data-testid="user-message"], [data-message-author-role], [data-role="user"], [data-role="assistant"], [class*="message-bubble" i], [class*="chat-message" i]'
  );
  msgCandidates.forEach((el) => {
    if (el.closest('.tm-drawer-overlay')) return;
    el.classList.add('theme-bubble');
    const testId = (el.getAttribute('data-testid') || '').toLowerCase();
    const roleAttr = (el.getAttribute('data-message-author-role') || el.getAttribute('data-role') || '').toLowerCase();
    if (testId === 'user-message' || roleAttr === 'user') el.setAttribute('data-role', 'user');
    else if (testId === 'agent-response' || roleAttr === 'assistant' || roleAttr === 'model' || roleAttr === 'ai') el.setAttribute('data-role', 'ai');
  });
}

function mountLauncherButton(studio) {
  if (document.getElementById('ag-theme-mod-fab')) return;
  const btn = document.createElement('button');
  btn.id = 'ag-theme-mod-fab';
  btn.type = 'button';
  btn.title = 'Open Ultimate Theme Mod Menu (Alt + T)';
  const dot = document.createElement('span');
  dot.className = 'ag-dot';
  const label = document.createElement('span');
  label.textContent = 'Theme Mod';
  btn.append(dot, label);
  btn.addEventListener('click', () => studio.toggle());
  document.body.appendChild(btn);

  window.addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 't') {
      e.preventDefault();
      studio.toggle();
    }
  });
}

function bootstrapAntigravityThemeMod() {
  if (window.__AG_ULTIMATE_THEME_ENGINE__) return;

  injectBridgeStyles();

  const engine = new ThemeEngine({
    storageKey: 'ag_ultimate_theme_engine_v4',
    userPresetsKey: 'ag_ultimate_theme_presets_v4'
  });
  const studio = new ThemeStudio(engine);

  window.__AG_ULTIMATE_THEME_ENGINE__ = engine;
  window.__AG_ULTIMATE_THEME_STUDIO__ = studio;

  mountLauncherButton(studio);
  tagAntigravityDOM();

  // Re-tag dynamically rendered React/Electron nodes (debounced)
  let tagTimer = null;
  const observer = new MutationObserver(() => {
    if (tagTimer) return;
    tagTimer = window.setTimeout(() => {
      tagTimer = null;
      tagAntigravityDOM();
    }, 350);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  console.log('[Antigravity Ultimate Theme Mod] Active! Press Alt+T or click "Theme Mod" button.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapAntigravityThemeMod);
} else {
  bootstrapAntigravityThemeMod();
}
