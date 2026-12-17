/**
 * boot-vfx.js (Free Edition) — Lightweight Fade-In Boot Splash + Procedural WebAudio SFX
 * Zero external dependencies, zero live backdrop-filter, ultra-lightweight CSS transition.
 * (60fps Dual-Layer Canvas Cinematic VFX — Senbon Torii, Katana Slash, Komorebi, Shoji Doors — is in Premium Edition.)
 */

export const SOUND_PRESETS = [
  ['auto', '✨ Auto (Per Theme)'],
  ['moonlit-bell', '🌕 Temple Bell'],
  ['crimson-shrine', '⛩️ Shrine Bells'],
  ['katana-slash', '⚡ Katana Slash'],
  ['katana-draw', '🗡️ Katana Draw'],
  ['complete', '⚔️ Slash & Taiko'],
  ['sakura-complete', '🌸 Furin & Koto'],
  ['bamboo', '🎋 Bamboo Zen'],
  ['crystal', '💎 Crystal Harp'],
  ['taiko', '🥁 Taiko']
];

export const GREETING_PACKS = {
  focus: [
    'Focus locked. What are we shipping today?',
    'Clean code, sharp mind. Ready to build.',
    'One problem at a time — let’s make it work cleanly.',
    'System ready. Drop your next mission.',
    'Ship fast, keep it clean. Where do we start?'
  ],
  lofi: [
    'Kopi hangat, suasana tenang… lanjut ngoding pelan-pelan ya.',
    'Nggak usah buru-buru, satu baris kode rapi lebih berarti.',
    'Tarik napas dulu, lalu kita bereskan bug ini bareng-bareng.',
    'Malam panjang, playlist jalan — mau bikin apa hari ini?',
    'Santai tapi jalan terus. Apa ide kecil yang mau diwujudkan?'
  ],
  midnight: [
    'Beneath quiet lights, sharp ideas bloom.',
    'Still waters reflect clear thoughts. Ready when you are.',
    'Night sky, calm focus — let the code flow.',
    'Workspace active. What shall we craft tonight?',
    'Welcome back. Your workspace awaits.'
  ]
};

let sharedActx = null;

export function playThemeSfx(kind = 'crystal', volPercent = 80) {
  const v = Math.max(0, Math.min(1, Number(volPercent) / 100));
  if (v <= 0.005) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!sharedActx || sharedActx.state === 'closed') sharedActx = new AC();
    if (sharedActx.state === 'suspended') sharedActx.resume().catch(() => {});
    const actx = sharedActx;
    const t0 = actx.currentTime + 0.01;
    const master = actx.createGain();
    master.gain.value = v * 0.45;
    master.connect(actx.destination);

    const makeNoise = (dur, decayPow = 1.6) => {
      const len = Math.max(1, Math.floor(actx.sampleRate * dur));
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decayPow);
      }
      const src = actx.createBufferSource();
      src.buffer = buf;
      return src;
    };

    const bell = (at, f, dur, amp) => {
      [1, 2.756, 5.404].forEach((mult, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = i === 0 ? 'sine' : 'triangle';
        o.frequency.value = f * mult;
        const a = amp / (i === 0 ? 1 : i === 1 ? 2.8 : 5.5);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(a, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur / (1 + i * 0.45));
        o.connect(g); g.connect(master);
        o.start(at); o.stop(at + dur + 0.04);
      });
    };

    const drum = (at, f0, amp) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0 * 2.1, at);
      o.frequency.exponentialRampToValueAtTime(Math.max(36, f0), at + 0.14);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(amp, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.48);
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + 0.52);
    };

    const clickWood = (at, f, amp) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, at);
      o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.055);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(amp, at + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.065);
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + 0.08);
    };

    const katanaSlash = (at, pitch = 1.0) => {
      const n = makeNoise(0.28, 1.8);
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(520 * pitch, at);
      bp.frequency.exponentialRampToValueAtTime(4200 * pitch, at + 0.07);
      bp.frequency.exponentialRampToValueAtTime(900 * pitch, at + 0.25);
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.75, at + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.27);
      n.connect(bp); bp.connect(g); g.connect(master);
      n.start(at);
      bell(at + 0.025, 2280 * pitch, 0.42, 0.22);
    };

    const katanaDraw = (at) => {
      const n = makeNoise(0.42, 1.2);
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 8;
      bp.frequency.setValueAtTime(1600, at);
      bp.frequency.exponentialRampToValueAtTime(5400, at + 0.34);
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.55, at + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.40);
      n.connect(bp); bp.connect(g); g.connect(master);
      n.start(at);
      bell(at + 0.22, 3120, 0.85, 0.18);
    };

    const koto = (at, f, dur, amp) => {
      const o = actx.createOscillator();
      const o2 = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'triangle';
      o2.type = 'sine';
      o.frequency.value = f;
      o2.frequency.value = f * 2;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(amp, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); o2.connect(g); g.connect(master);
      o.start(at); o2.start(at);
      o.stop(at + dur + 0.04); o2.stop(at + dur + 0.04);
    };

    if (kind === 'taiko') {
      clickWood(t0, 1520, 0.45);
      drum(t0 + 0.08, 62, 0.95);
      drum(t0 + 0.30, 54, 0.85);
    } else if (kind === 'katana-draw') {
      katanaDraw(t0);
    } else if (kind === 'katana-slash') {
      katanaSlash(t0, 1.0);
      katanaSlash(t0 + 0.16, 1.22);
    } else if (kind === 'complete') {
      katanaSlash(t0, 1.06);
      clickWood(t0 + 0.32, 2100, 0.42);
      drum(t0 + 0.36, 58, 0.82);
      bell(t0 + 0.38, 440, 1.9, 0.28);
    } else if (kind === 'sakura-complete') {
      koto(t0, 523.25, 1.1, 0.30);
      koto(t0 + 0.11, 659.25, 1.2, 0.28);
      bell(t0 + 0.24, 1046.5, 2.1, 0.26);
      bell(t0 + 0.34, 1567.98, 1.8, 0.16);
    } else if (kind === 'bamboo') {
      drum(t0, 195, 0.72);
      koto(t0 + 0.015, 740, 0.26, 0.42);
      bell(t0 + 0.18, 659.25, 1.5, 0.22);
    } else if (kind === 'moonlit-bell') {
      drum(t0, 74, 0.55);
      bell(t0 + 0.02, 196.0, 2.8, 0.44);
      bell(t0 + 0.04, 392.0, 2.2, 0.22);
      bell(t0 + 0.24, 1174.66, 1.8, 0.18);
    } else if (kind === 'crimson-shrine') {
      drum(t0, 56, 0.86);
      bell(t0 + 0.08, 783.99, 1.9, 0.26);
      bell(t0 + 0.19, 1046.5, 1.7, 0.22);
      bell(t0 + 0.31, 1318.5, 1.8, 0.18);
    } else {
      bell(t0, 587.33, 1.6, 0.22);
      bell(t0 + 0.09, 739.99, 1.7, 0.22);
      bell(t0 + 0.18, 880, 1.8, 0.24);
      bell(t0 + 0.28, 1174.66, 2.1, 0.20);
    }
    setTimeout(() => { try { master.disconnect(); } catch {} }, 4000);
  } catch {}
}

export function resolveBootMotionForPreset() {
  return 'simple-fade';
}

export function cleanupBootIntro() {
  if (Array.isArray(window.__AG_ULTIMATE_BOOT_TIMERS__)) {
    window.__AG_ULTIMATE_BOOT_TIMERS__.forEach((t) => clearTimeout(t));
  }
  window.__AG_ULTIMATE_BOOT_TIMERS__ = [];
  if (window.__AG_ULTIMATE_BOOT_KEY__) {
    window.removeEventListener('keydown', window.__AG_ULTIMATE_BOOT_KEY__, true);
    window.__AG_ULTIMATE_BOOT_KEY__ = null;
  }
  document.querySelectorAll('#ag-boot-overlay, #ag-boot-style').forEach((el) => el.remove());
}

/**
 * Simple, lightweight fade-in/fade-out boot splash for Free Edition.
 */
export function playBootIntro(engine, { forceReplay = false } = {}) {
  const st = engine.getState();
  if (!st.enabled) return;
  if (!forceReplay && (!st.openingAnimation || window.__AG_ULTIMATE_BOOT_PLAYED__)) return;
  cleanupBootIntro();
  window.__AG_ULTIMATE_BOOT_PLAYED__ = true;

  const p = st.palette || {};
  const accent = p.primaryAccent || '#38bdf8';
  const accent2 = p.secondaryAccent || '#a855f7';
  const bg = p.surfaceBase || '#090d16';
  const presetLabel = String(st.presetId || 'CUSTOM').replace(/-/g, ' ').toUpperCase();

  const style = document.createElement('style');
  style.id = 'ag-boot-style';
  style.textContent = `
    @keyframes ag-free-fade-in {
      from { opacity: 0; transform: translateY(10px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    #ag-boot-overlay {
      position: fixed; inset: 0; z-index: 2147483000;
      display: flex; align-items: center; justify-content: center;
      background:
        radial-gradient(circle at 50% 42%, color-mix(in srgb, ${accent} 18%, transparent), transparent 58%),
        ${bg};
      color: #f8fafc;
      font-family: var(--theme-font-ui, Inter, system-ui, -apple-system, sans-serif);
      opacity: 1;
      transition: opacity 0.42s ease;
    }
    #ag-boot-overlay.ag-boot-leaving {
      opacity: 0;
      pointer-events: none;
    }
    .ag-free-boot-card {
      text-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      padding: 30px 42px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid color-mix(in srgb, ${accent} 38%, transparent);
      box-shadow: 0 20px 54px rgba(0, 0, 0, 0.55);
      animation: ag-free-fade-in 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .ag-free-boot-kicker {
      font-size: 11px; font-weight: 700; letter-spacing: 0.22em;
      color: ${accent};
    }
    .ag-free-boot-title {
      font-size: clamp(22px, 3vw, 34px); font-weight: 800; letter-spacing: 0.08em;
      background: linear-gradient(90deg, #ffffff, ${accent2});
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .ag-free-boot-sub {
      font-size: 12px; letter-spacing: 0.14em; color: #94a3b8;
    }
    .ag-free-boot-btn {
      margin-top: 6px; padding: 9px 22px; border-radius: 8px; cursor: pointer;
      background: ${accent}; border: none; color: #090d16;
      font-size: 12px; font-weight: 700; letter-spacing: 0.12em;
      transition: transform 0.14s ease, opacity 0.14s ease;
    }
    .ag-free-boot-btn:hover { transform: translateY(-1px); opacity: 0.92; }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('section');
  overlay.id = 'ag-boot-overlay';
  overlay.innerHTML = `
    <div class="ag-free-boot-card">
      <div class="ag-free-boot-kicker">ANTIGRAVITY ULTIMATE THEME</div>
      <div class="ag-free-boot-title">${presetLabel}</div>
      <div class="ag-free-boot-sub">WORKSPACE READY</div>
      <button type="button" class="ag-free-boot-btn" id="ag-boot-enter">ENTER</button>
    </div>
  `;
  document.body.appendChild(overlay);

  let exiting = false;
  const finish = () => {
    if (exiting) return;
    exiting = true;
    overlay.classList.add('ag-boot-leaving');
    window.__AG_ULTIMATE_BOOT_TIMERS__.push(setTimeout(() => cleanupBootIntro(), 440));
  };

  document.getElementById('ag-boot-enter')?.addEventListener('click', finish);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) finish(); });
  window.__AG_ULTIMATE_BOOT_KEY__ = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      finish();
    }
  };
  window.addEventListener('keydown', window.__AG_ULTIMATE_BOOT_KEY__, true);

  // Auto-fade cleanly after 1.6s so Free edition feels snappy and unobtrusive
  window.__AG_ULTIMATE_BOOT_TIMERS__.push(setTimeout(finish, 1600));
}

export function bindCloseReplayHook(engine) {
  if (window.__AG_ULTIMATE_CLOSE_HOOK__) return;
  window.__AG_ULTIMATE_CLOSE_HOOK__ = true;

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('[data-testid="window-control-close"]')) {
      window.__AG_ULTIMATE_CLOSED_TO_TRAY__ = true;
    }
  }, true);

  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'F4') window.__AG_ULTIMATE_CLOSED_TO_TRAY__ = true;
  }, true);

  const maybeReplay = () => {
    if (!window.__AG_ULTIMATE_CLOSED_TO_TRAY__ || document.hidden) return;
    window.__AG_ULTIMATE_CLOSED_TO_TRAY__ = false;
    const st = engine.getState();
    if (st.enabled && st.openingAnimation) {
      setTimeout(() => playBootIntro(engine, { forceReplay: true }), 180);
    }
  };
  document.addEventListener('visibilitychange', maybeReplay);
  window.addEventListener('focus', maybeReplay);
}
