/**
 * antigravity-injector.js
 * Injected directly into Antigravity Desktop (Electron/Chromium renderer).
 * Bridges Antigravity's native DOM to Ultimate Custom Theme Engine & Theme Studio.
 */

import { ThemeEngine } from './theme-engine.js';
import { ThemeStudio } from './theme-studio.js';
import { playBootIntro, bindCloseReplayHook } from './boot-vfx.js';
import { mountUsageHud } from './usage-hud.js';

const BRIDGE_CSS = `
/* Ensure Antigravity root & layout panes stay transparent so wallpaper (z:0), scrim (z:1), and particles (z:2) show through */
[data-theme-engine="active"] html,
[data-theme-engine="active"] body,
[data-theme-engine="active"] #root,
[data-theme-engine="active"] #app,
[data-theme-engine="active"] #react-app,
[data-theme-engine="active"] .agy-shell,
[data-theme-engine="active"] .agy-inset-shell,
[data-theme-engine="active"] [data-testid="sidebar-split"],
[data-theme-engine="active"] .ag-theme-transparent-pane,
[data-theme-engine="active"] .monaco-workbench {
  background: transparent !important;
  background-color: transparent !important;
}

[data-theme-engine="active"] .agy-inset-shell.ag-theme-readable-surface .ag-theme-transparent-pane {
  background: color-mix(in srgb, var(--theme-surface-base, #090d16) 78%, transparent) !important;
  background-color: color-mix(in srgb, var(--theme-surface-base, #090d16) 78%, transparent) !important;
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

/* Antigravity 2.0: prevent double box inside the single ornate .surface-composer frame */
[data-theme-engine="active"] .surface-composer.theme-composer-box {
  position: relative;
  overflow: visible !important;
}
[data-theme-engine="active"] .surface-composer.theme-composer-box > .surface-composer-card {
  background: transparent !important;
  background-color: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}

/* Antigravity 2.0: clean fit for user bubble pill & AI response card + Panel Opacity scaling */
[data-theme-engine="active"] .agy-user-bubble-frame {
  background: transparent !important;
  padding: 0 !important;
}
[data-theme-engine="active"] .agy-user-bubble.theme-bubble[data-role="user"] {
  position: relative;
  padding: 10px 16px !important;
  max-width: 100%;
  background: color-mix(in srgb, var(--theme-user-bubble-bg, rgba(239, 51, 64, 0.22)) calc(var(--theme-panel-opacity, 0.85) * 100%), transparent) !important;
}
[data-theme-engine="active"] [data-testid="agent-response"].theme-bubble[data-role="ai"] {
  position: relative;
  padding: 14px 18px !important;
  background: color-mix(in srgb, var(--theme-ai-bubble-bg, rgba(12, 13, 18, 0.78)) calc(var(--theme-panel-opacity, 0.85) * 100%), transparent) !important;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--theme-primary-accent, #ef3340) 38%, transparent), 0 8px 26px rgba(0, 0, 0, 0.36);
}
[data-theme-engine="active"] .surface-composer.theme-composer-box {
  background: color-mix(in srgb, var(--theme-composer-bg, rgba(12, 13, 18, 0.84)) calc(var(--theme-panel-opacity, 0.85) * 100%), transparent) !important;
}
[data-theme-engine="active"] .ag-theme-no-fade {
  background: transparent !important;
  background-image: none !important;
}
[data-theme-engine="active"] [data-testid="agent-response"] pre,
[data-theme-engine="active"] [data-testid="agent-response"] pre > div,
[data-theme-engine="active"] [data-testid="agent-response"] [class*="code-block" i] {
  background: color-mix(in srgb, var(--theme-code-block-bg, rgba(8, 9, 13, 0.92)) calc(var(--theme-panel-opacity, 0.85) * 100%), transparent) !important;
  background-color: color-mix(in srgb, var(--theme-code-block-bg, rgba(8, 9, 13, 0.92)) calc(var(--theme-panel-opacity, 0.85) * 100%), transparent) !important;
}
[data-theme-engine="active"] .theme-sidebar {
  box-shadow: inset -1px 0 0 color-mix(in srgb, var(--theme-primary-accent, #ef3340) 32%, transparent) !important;
}
[data-theme-engine="active"] .theme-sidebar .bg-sidebar {
  background: transparent !important;
  background-color: transparent !important;
}
/* Antigravity 2.0: Hide Sidebar collapses left pane only; Zen Mode fades whole UI to showcase 4K wallpaper */
[data-theme-engine="active"][data-sidebar-hidden="true"] .theme-sidebar {
  width: 0 !important;
  min-width: 0 !important;
  max-width: 0 !important;
  opacity: 0 !important;
  pointer-events: none !important;
  overflow: hidden !important;
}
[data-theme-engine="active"][data-zen-mode="true"] [data-testid="sidebar-split"] {
  opacity: 0.04 !important;
  transition: opacity 0.35s ease !important;
}
[data-theme-engine="active"][data-zen-mode="true"] [data-testid="sidebar-split"]:hover {
  opacity: 0.92 !important;
}

[data-theme-engine="active"] .ag-welcome-text {
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.92), 0 0 24px rgba(0, 0, 0, 0.78) !important;
  color: var(--theme-text-primary, #f8fafc) !important;
}

/* Floating quick launcher pill inside Antigravity (bottom-right so it never covers sidebar Settings) */
#ag-theme-mod-fab {
  position: fixed;
  bottom: 14px;
  right: 16px;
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
  background: rgba(15, 23, 42, 0.94);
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
  const existing = document.getElementById('ag-theme-bridge-css');
  if (existing) {
    existing.textContent = BRIDGE_CSS;
    return;
  }
  const style = document.createElement('style');
  style.id = 'ag-theme-bridge-css';
  style.textContent = BRIDGE_CSS;
  document.head.appendChild(style);
}

/**
 * Tags Antigravity 2.0 and Monaco-based IDE DOM elements cleanly without nesting duplicates,
 * and clears opaque canvas wrappers so wallpaper & 60fps particles stay visible.
 */
function tagAntigravityDOM() {
  // 0. Clear ONLY full-pane opaque Antigravity 2.0 layout wrappers (never inner cards);
  //    on non-chat views (Plugins, Automations, Settings), add a readable translucent surface.
  const insetShell = document.querySelector('.agy-inset-shell');
  if (insetShell) {
    const isChatView = Boolean(
      insetShell.querySelector('.surface-composer, [data-testid="agent-response"], .agy-user-bubble')
    );
    insetShell.classList.toggle('ag-theme-readable-surface', !isChatView);

    const shellRect = insetShell.getBoundingClientRect();
    const minH = Math.max(320, shellRect.height - 110);
    const layoutNodes = insetShell.querySelectorAll('div, main, section');
    for (let i = 0; i < layoutNodes.length; i++) {
      const el = layoutNodes[i];
      if (
        el.classList.contains('theme-sidebar') ||
        el.classList.contains('theme-composer-box') ||
        el.classList.contains('theme-bubble') ||
        el.closest('.tm-drawer-overlay, [role="menu"], [role="dialog"], .surface-composer, [data-testid="agent-response"], .agy-user-bubble')
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      const isFullHeightPane = rect.width >= 320 && rect.height >= minH;
      if (!isFullHeightPane) {
        if (el.classList.contains('ag-theme-transparent-pane')) {
          el.classList.remove('ag-theme-transparent-pane');
        }
        continue;
      }
      if (!el.classList.contains('ag-theme-transparent-pane')) {
        const bg = getComputedStyle(el).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
          el.classList.add('ag-theme-transparent-pane');
        }
      }
    }

    // Clear Antigravity's dark scroll-fade strips (e.g. linear-gradient(to top, rgb(7,7,8), transparent))
    const fadeNodes = insetShell.querySelectorAll('.pointer-events-none');
    for (let i = 0; i < fadeNodes.length; i++) {
      const el = fadeNodes[i];
      if (el.classList.contains('ag-theme-no-fade') || el.closest('.tm-drawer-overlay')) continue;
      const bgImg = getComputedStyle(el).backgroundImage;
      if (bgImg && bgImg.includes('gradient') && /rgb\(\s*(?:7,\s*7,\s*8|17,\s*17,\s*20|0,\s*0,\s*0)\s*\)/.test(bgImg)) {
        el.classList.add('ag-theme-no-fade');
      }
    }
  }

  // 1. Sidebar / Left Navigation (single non-nested element)
  const agySidebar = document.querySelector('[data-testid="sidebar-split"] > :first-child');
  if (agySidebar) {
    agySidebar.classList.add('theme-sidebar');
    agySidebar.querySelectorAll('.theme-sidebar').forEach((child) => child.classList.remove('theme-sidebar'));
  } else {
    const sidebarCandidates = document.querySelectorAll(
      'aside, nav[aria-label], [class*="sidebar" i], [class*="Sidebar"], [data-testid*="sidebar" i], .part.sidebar'
    );
    sidebarCandidates.forEach((el) => {
      if (el.closest('.tm-drawer-overlay') || el.parentElement?.closest('.theme-sidebar')) return;
      const rect = el.getBoundingClientRect();
      if (rect.width >= 140 && rect.width <= 420 && rect.height >= 300 && rect.left <= 60) {
        el.classList.add('theme-sidebar');
      }
    });
  }

  // 2. Composer / Prompt Input Box (EXACTLY ONE wrapper — never nested!)
  const agyComposers = document.querySelectorAll('.surface-composer');
  if (agyComposers.length > 0) {
    agyComposers.forEach((comp) => {
      if (comp.closest('.tm-drawer-overlay')) return;
      comp.classList.add('theme-composer-box');
      comp.querySelectorAll('.theme-composer-box').forEach((nested) => nested.classList.remove('theme-composer-box'));
    });
  } else {
    const inputCandidates = document.querySelectorAll(
      'textarea, [contenteditable="true"][role="textbox"], [data-testid*="composer" i]'
    );
    inputCandidates.forEach((el) => {
      if (el.closest('.tm-drawer-overlay') || el.closest('.theme-composer-box')) return;
      const box = el.closest('form, [class*="composer" i], [class*="prompt" i]') || el.parentElement;
      if (box && !box.closest('.tm-drawer-overlay') && !box.parentElement?.closest('.theme-composer-box') && box.getBoundingClientRect().width > 240) {
        box.classList.add('theme-composer-box');
      }
    });
  }

  // 3. Chat Message Bubbles (Antigravity 2.0 inner user pill & AI response card)
  const agyUserBubbles = document.querySelectorAll('.agy-user-bubble');
  if (agyUserBubbles.length > 0) {
    document.querySelectorAll('[data-testid="user-message"].theme-bubble').forEach((row) => {
      row.classList.remove('theme-bubble');
      row.removeAttribute('data-role');
    });
    agyUserBubbles.forEach((el) => {
      if (el.closest('.tm-drawer-overlay')) return;
      el.classList.add('theme-bubble');
      el.setAttribute('data-role', 'user');
    });
  }

  const agyAiCards = document.querySelectorAll('[data-testid="agent-response"]');
  if (agyAiCards.length > 0) {
    agyAiCards.forEach((el) => {
      if (el.closest('.tm-drawer-overlay')) return;
      el.classList.add('theme-bubble');
      el.setAttribute('data-role', 'ai');
    });
  }

  if (agyUserBubbles.length === 0 && agyAiCards.length === 0) {
    const msgCandidates = document.querySelectorAll(
      '[data-message-author-role], [data-role="user"], [data-role="assistant"], [class*="message-bubble" i], [class*="chat-message" i]'
    );
    msgCandidates.forEach((el) => {
      if (el.closest('.tm-drawer-overlay') || el.parentElement?.closest('.theme-bubble')) return;
      el.classList.add('theme-bubble');
      const roleAttr = (el.getAttribute('data-message-author-role') || el.getAttribute('data-role') || '').toLowerCase();
      if (roleAttr === 'user') el.setAttribute('data-role', 'user');
      else if (roleAttr === 'assistant' || roleAttr === 'model' || roleAttr === 'ai') el.setAttribute('data-role', 'ai');
    });
  }

  // 4. Empty-state Welcome Greeting override + readable shadow over bright wallpapers
  const eng = window.__AG_ULTIMATE_THEME_ENGINE__;
  const st = eng?.getState?.();
  if (st?.enabled && st.welcomeEnabled !== false && st.welcomeGreeting) {
    const rx = /^(?:Good\s+to\s+see\s+you|Hey\s+[^,]{1,40},\s+what\s+should\s+we\s+build|Welcome\s+back|What\s+would\s+you\s+like\s+to\s+build)/i;
    const headings = document.querySelectorAll('h1, h2, [class*="text-2xl"], [class*="text-xl"]');
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];
      if (h.closest('.tm-drawer-overlay, [data-testid="agent-response"], .agy-user-bubble')) continue;
      if (h.dataset.agGreetingApplied === '1') {
        if (h.textContent !== st.welcomeGreeting) h.textContent = st.welcomeGreeting;
        continue;
      }
      const txt = (h.textContent || '').trim();
      if (txt.length > 6 && txt.length < 90 && rx.test(txt)) {
        if (!h.dataset.agOrigGreeting) h.dataset.agOrigGreeting = txt;
        h.dataset.agGreetingApplied = '1';
        h.classList.add('ag-welcome-text');
        h.textContent = st.welcomeGreeting;
      }
    }
  } else {
    document.querySelectorAll('[data-ag-greeting-applied="1"]').forEach((h) => {
      if (h.dataset.agOrigGreeting) h.textContent = h.dataset.agOrigGreeting;
      h.classList.remove('ag-welcome-text');
      delete h.dataset.agGreetingApplied;
    });
  }
}

function syncLauncherLabel(enabled) {
  const label = document.querySelector('#ag-theme-mod-fab .ag-fab-label');
  if (label) label.textContent = enabled ? 'Theme Mod' : 'Theme Mod (Off)';
}

function mountLauncherButton(studio, engine) {
  if (document.getElementById('ag-theme-mod-fab')) return;
  const btn = document.createElement('button');
  btn.id = 'ag-theme-mod-fab';
  btn.type = 'button';
  btn.title = 'Open Ultimate Theme Mod Menu (Alt + T)';
  const dot = document.createElement('span');
  dot.className = 'ag-dot';
  const label = document.createElement('span');
  label.className = 'ag-fab-label';
  label.textContent = engine.getState().enabled ? 'Theme Mod' : 'Theme Mod (Off)';
  btn.append(dot, label);
  btn.addEventListener('click', () => studio.toggle());
  document.body.appendChild(btn);
  engine.subscribe((s) => syncLauncherLabel(s.enabled));

  window.addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 't') {
      e.preventDefault();
      studio.toggle();
    }
  });
}

function bootstrapAntigravityThemeMod() {
  injectBridgeStyles();
  if (window.__AG_ULTIMATE_OBSERVER__) {
    try { window.__AG_ULTIMATE_OBSERVER__.disconnect(); } catch {}
    window.__AG_ULTIMATE_OBSERVER__ = null;
  }

  let engine = window.__AG_ULTIMATE_THEME_ENGINE__;
  let studio = window.__AG_ULTIMATE_THEME_STUDIO__;
  if (!engine) {
    engine = new ThemeEngine({
      storageKey: 'ag_ultimate_theme_engine_v4',
      userPresetsKey: 'ag_ultimate_theme_presets_v4'
    });
    studio = new ThemeStudio(engine);
    window.__AG_ULTIMATE_THEME_ENGINE__ = engine;
    window.__AG_ULTIMATE_THEME_STUDIO__ = studio;
    mountLauncherButton(studio, engine);
  }
  window.__AG_ULTIMATE_TAG_DOM__ = tagAntigravityDOM;
  tagAntigravityDOM();
  mountUsageHud(engine);
  bindCloseReplayHook(engine);
  playBootIntro(engine, { forceReplay: false });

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
  window.__AG_ULTIMATE_OBSERVER__ = observer;

  console.log('[Antigravity Ultimate Theme Mod] Active! Press Alt+T or click "Theme Mod" button.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapAntigravityThemeMod);
} else {
  bootstrapAntigravityThemeMod();
}
