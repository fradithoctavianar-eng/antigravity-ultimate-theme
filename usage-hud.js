/**
 * usage-hud.js — Inline Composer Quota HUD (Real Antigravity View Usage Sync),
 * Breathing Lantern Glow during AI streaming, and Task Completion SFX trigger.
 */

import { playThemeSfx } from './boot-vfx.js';

const LS_QUOTA = 'ag_ultimate_usage_quota_v1';
const SYNC_TTL_MS = 3 * 60 * 1000;
const RING_LEN = 43.98;

function readJson(k, fb) {
  try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch { return fb; }
}
function writeJson(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}

export function mountUsageHud(engine) {
  if (window.__AG_ULTIMATE_USAGE_API__) {
    try { window.__AG_ULTIMATE_USAGE_API__.destroy(); } catch {}
  }

  let quota = readJson(LS_QUOTA, null);
  let syncing = false;
  let lastAutoSyncAt = 0;
  let open = false;
  let activeTab = null;
  let hudEl = null;
  let popEl = null;
  let wasRunning = false;
  let completeTimer = null;
  let destroyed = false;
  let lastHudSig = '';

  const styleId = 'ag-ultimate-usage-css';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    body.ag-usage-stealth [role="menu"],
    body.ag-usage-stealth [data-base-ui-popup] {
      opacity: 0 !important;
      pointer-events: none !important;
    }
    @keyframes ag-lantern-breathe {
      0%, 100% { box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45), 0 0 14px var(--theme-accent-glow, rgba(239, 51, 64, 0.32)); }
      50% { box-shadow: 0 6px 28px rgba(0, 0, 0, 0.55), 0 0 28px var(--theme-accent-glow, rgba(239, 51, 64, 0.48)); }
    }
    .surface-composer.ag-ai-thinking {
      animation: ag-lantern-breathe 2.2s ease-in-out infinite !important;
    }
    #ag-usage-hud {
      display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px;
      border-radius: 999px; cursor: pointer; font-size: 11px; font-weight: 600;
      color: var(--theme-text-primary, #f8fafc);
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid var(--theme-border-strong, rgba(239, 51, 64, 0.42));
      margin-left: 6px; user-select: none; white-space: nowrap;
    }
    #ag-usage-hud:hover { border-color: var(--theme-primary-accent, #ef3340); }
    #ag-usage-hud .u-val { color: var(--theme-primary-accent, #ef3340); font-weight: 700; }
    #ag-usage-hud .u-sep { opacity: 0.35; }
    #ag-usage-pop {
      position: fixed; z-index: 9985; width: 310px; padding: 14px; border-radius: 14px;
      background: var(--theme-modal-bg, rgba(13, 19, 34, 0.96));
      border: 1px solid var(--theme-border-strong, rgba(239, 51, 64, 0.45));
      color: var(--theme-text-primary, #f8fafc);
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.62);
      font-family: var(--theme-font-ui, Inter, system-ui, sans-serif);
      font-size: 12px; display: none;
    }
    #ag-usage-pop.open { display: block; }
    #ag-usage-pop .u-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    #ag-usage-pop .u-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
    #ag-usage-pop .u-tab {
      flex: 1; padding: 5px 8px; border-radius: 8px; cursor: pointer; font-size: 11.5px; font-weight: 600;
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1;
    }
    #ag-usage-pop .u-tab.active {
      background: var(--theme-primary-accent, #ef3340); color: #090a0d; border-color: transparent;
    }
    #ag-usage-pop .u-row { display: flex; justify-content: space-between; margin: 6px 0 3px; font-size: 11.5px; }
    #ag-usage-pop .u-bar { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.10); overflow: hidden; margin-bottom: 8px; }
    #ag-usage-pop .u-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--theme-primary-accent, #ef3340), var(--theme-secondary-accent, #e2e8f0)); }
    #ag-usage-pop .u-sync {
      padding: 3px 9px; border-radius: 7px; font-size: 11px; cursor: pointer;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #f8fafc;
    }
  `;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const currentFamily = () => {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    const l = (trig?.getAttribute('data-model-label') || trig?.textContent || '').toLowerCase();
    return l.includes('claude') ? 'claude' : 'gemini';
  };

  function parseSection(text) {
    const out = {};
    const wk = text.match(/Weekly\s+limit\s+[\r\n]*(\d+)%\s*left(?:\s+[\r\n]*Resets\s+in\s+([^\r\n]+))?/i);
    if (wk) out.weekly = { left: parseInt(wk[1], 10), resets: (wk[2] || '').trim() };
    const h5 = text.match(/5h\s+limit\s+[\r\n]*(\d+)%\s*left(?:\s+[\r\n]*Resets\s+in\s+([^\r\n]+))?/i);
    if (h5) out.h5 = { left: parseInt(h5[1], 10), resets: (h5[2] || '').trim() };
    return (out.weekly || out.h5) ? out : null;
  }

  function scrapeVisibleUsageMenu() {
    const menus = document.querySelectorAll('[role="menu"], [data-base-ui-popup]');
    for (const m of menus) {
      const txt = m.innerText || '';
      if (/Gemini Models/i.test(txt) && /%\s*left/i.test(txt)) {
        const gIdx = txt.search(/Gemini Models/i);
        const cIdx = txt.search(/Claude and GPT/i);
        const gChunk = gIdx >= 0 ? (cIdx > gIdx ? txt.slice(gIdx, cIdx) : txt.slice(gIdx)) : '';
        const cChunk = cIdx >= 0 ? (gIdx > cIdx ? txt.slice(cIdx, gIdx) : txt.slice(cIdx)) : '';
        const gemini = parseSection(gChunk);
        const claude = parseSection(cChunk);
        if (gemini || claude) {
          quota = { gemini, claude, updatedAt: Date.now() };
          writeJson(LS_QUOTA, quota);
          return quota;
        }
      }
    }
    return null;
  }

  async function syncRealQuota(force = false) {
    if (destroyed || syncing || !engine.getState().enabled) return quota;
    const now = Date.now();
    if (!force && quota?.updatedAt && now - quota.updatedAt < SYNC_TTL_MS) return quota;
    if (!force && now - lastAutoSyncAt < 20000) return quota;
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig || document.querySelector('[role="menu"]')) return quota;

    syncing = true;
    lastAutoSyncAt = now;
    const prevFocus = document.activeElement;
    document.body.classList.add('ag-usage-stealth');
    try {
      trig.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }));
      trig.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
      trig.click();
      let target = null;
      for (let i = 0; i < 10; i++) {
        await sleep(70);
        const leaf = Array.from(document.querySelectorAll('[role="menuitem"], [role="menu"] *'))
          .find((el) => el.children.length === 0 && /^View Usage$/i.test((el.textContent || '').trim()));
        if (leaf) { target = leaf.closest('[role="menuitem"], button, [tabindex]') || leaf; break; }
      }
      if (target) {
        target.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
        target.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        target.click();
        for (let i = 0; i < 14; i++) {
          await sleep(100);
          if (scrapeVisibleUsageMenu()) break;
        }
      }
    } catch {} finally {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(60);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(60);
      document.body.classList.remove('ag-usage-stealth');
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function' && prevFocus !== document.body) {
        try { prevFocus.focus({ preventScroll: true }); } catch {}
      }
      syncing = false;
      render();
    }
    return quota;
  }

  function render() {
    const st = engine.getState();
    const showHud = st.enabled && st.usageHud !== false;
    const footer = document.querySelector('.agy-composer-footer');
    if (!showHud || !footer) {
      if (hudEl) hudEl.style.display = 'none';
      if (popEl) popEl.classList.remove('open');
      return;
    }
    if (!hudEl || !hudEl.isConnected) {
      hudEl = document.createElement('button');
      hudEl.id = 'ag-usage-hud';
      hudEl.type = 'button';
      hudEl.title = 'Click to view Gemini / Claude Quota';
      hudEl.addEventListener('click', (e) => {
        e.stopPropagation();
        open = !open;
        if (open) { syncRealQuota(false); positionPop(); }
        render();
      });
      footer.appendChild(hudEl);
    }
    hudEl.style.display = 'inline-flex';
    const fam = activeTab || currentFamily();
    const sec = (quota && quota[fam]) || (quota && (quota.gemini || quota.claude)) || null;
    const wk = sec?.weekly?.left;
    const h5 = sec?.h5?.left;
    const ctxPct = Math.min(99, Math.round((document.querySelectorAll('[data-testid="agent-response"], .agy-user-bubble').length * 3.5)));
    const hudSig = `${wk ?? '--'}|${h5 ?? '--'}|${ctxPct}`;
    if (hudSig !== lastHudSig) {
      lastHudSig = hudSig;
      const dash = ((100 - ctxPct) / 100 * RING_LEN).toFixed(1);
      hudEl.innerHTML =
        `<span>Wk <span class="u-val">${wk != null ? wk + '%' : '--'}</span></span>` +
        `<span class="u-sep">·</span>` +
        `<span>5h <span class="u-val">${h5 != null ? h5 + '%' : '--'}</span></span>` +
        `<span class="u-sep">·</span>` +
        `<svg width="16" height="16" viewBox="0 0 18 18" style="vertical-align:middle">` +
        `<circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2.2"/>` +
        `<circle cx="9" cy="9" r="7" fill="none" stroke="var(--theme-primary-accent,#ef3340)" stroke-width="2.2" stroke-dasharray="${RING_LEN}" stroke-dashoffset="${dash}" transform="rotate(-90 9 9)"/>` +
        `</svg><span>${ctxPct}%</span>`;
    }

    if (!popEl || !popEl.isConnected) {
      popEl = document.createElement('div');
      popEl.id = 'ag-usage-pop';
      document.body.appendChild(popEl);
    }
    popEl.classList.toggle('open', open);
    if (open) {
      const gActive = fam === 'gemini';
      const data = gActive ? quota?.gemini : quota?.claude;
      const wkVal = data?.weekly?.left ?? '--';
      const h5Val = data?.h5?.left ?? '--';
      popEl.innerHTML = `
        <div class="u-head">
          <strong>Plan Usage Quota</strong>
          <button type="button" class="u-sync" id="ag-u-sync">${syncing ? 'Syncing…' : '↻ Sync'}</button>
        </div>
        <div class="u-tabs">
          <button type="button" class="u-tab ${gActive ? 'active' : ''}" data-tab="gemini">Gemini</button>
          <button type="button" class="u-tab ${!gActive ? 'active' : ''}" data-tab="claude">Claude / GPT</button>
        </div>
        <div class="u-row"><span>5h Window</span><strong>${h5Val}${h5Val !== '--' ? '%' : ''} ${data?.h5?.resets ? '· ' + data.h5.resets : ''}</strong></div>
        <div class="u-bar"><div class="u-fill" style="width:${typeof h5Val === 'number' ? h5Val : 0}%"></div></div>
        <div class="u-row"><span>Weekly Limit</span><strong>${wkVal}${wkVal !== '--' ? '%' : ''} ${data?.weekly?.resets ? '· ' + data.weekly.resets : ''}</strong></div>
        <div class="u-bar"><div class="u-fill" style="width:${typeof wkVal === 'number' ? wkVal : 0}%"></div></div>
      `;
      popEl.querySelector('#ag-u-sync')?.addEventListener('click', () => syncRealQuota(true));
      popEl.querySelectorAll('.u-tab').forEach((b) => {
        b.addEventListener('click', () => { activeTab = b.dataset.tab; render(); });
      });
      positionPop();
    }
  }

  function positionPop() {
    if (!hudEl || !popEl) return;
    const r = hudEl.getBoundingClientRect();
    popEl.style.left = `${Math.max(12, Math.min(window.innerWidth - 324, r.left - 80))}px`;
    popEl.style.bottom = `${Math.max(12, window.innerHeight - r.top + 10)}px`;
  }

  function checkStreamingAndSfx() {
    const st = engine.getState();
    if (!st.enabled) {
      document.querySelectorAll('.surface-composer.ag-ai-thinking').forEach((c) => c.classList.remove('ag-ai-thinking'));
      wasRunning = false;
      if (completeTimer) { clearTimeout(completeTimer); completeTimer = null; }
      return;
    }
    const isRunning = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    document.querySelectorAll('.surface-composer').forEach((c) => {
      c.classList.toggle('ag-ai-thinking', Boolean(st.enabled && st.breathingGlow !== false && isRunning));
    });
    if (isRunning) {
      wasRunning = true;
      if (completeTimer) { clearTimeout(completeTimer); completeTimer = null; }
    } else if (wasRunning && !completeTimer) {
      completeTimer = setTimeout(() => {
        completeTimer = null;
        if (document.querySelector('[data-testid="input-cancel-button"]')) return;
        wasRunning = false;
        const cur = engine.getState();
        if (cur.enabled && cur.audio?.enabled) {
          const preset = cur.taskSoundPreset || 'auto';
          const autoKind =
            cur.presetId === 'samurai-sunset' ? 'complete' :
            cur.presetId === 'yozakura-garden' ? 'sakura-complete' :
            cur.presetId === 'crimson-forest' ? 'crimson-shrine' : 'moonlit-bell';
          playThemeSfx(preset === 'auto' ? autoKind : preset, Math.round((cur.audio.volume ?? 0.6) * 100));
        }
        syncRealQuota(false);
      }, 650);
    }
  }

  const onDocClick = (e) => {
    if (open && popEl && !popEl.contains(e.target) && (!hudEl || !hudEl.contains(e.target))) {
      open = false;
      render();
    }
  };
  document.addEventListener('click', onDocClick);
  const timer = setInterval(() => {
    if (destroyed) return;
    render();
    checkStreamingAndSfx();
  }, 1200);
  render();
  setTimeout(() => syncRealQuota(false), 2000);

  const api = {
    refresh: () => render(),
    sync: () => syncRealQuota(true),
    destroy: () => {
      destroyed = true;
      clearInterval(timer);
      if (completeTimer) clearTimeout(completeTimer);
      document.removeEventListener('click', onDocClick);
      if (hudEl) hudEl.remove();
      if (popEl) popEl.remove();
    }
  };
  window.__AG_ULTIMATE_USAGE_API__ = api;
  return api;
}
