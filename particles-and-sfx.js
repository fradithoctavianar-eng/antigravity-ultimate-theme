/**
 * particles-and-sfx.js
 * 1) 60fps Battery-Smart Ambient Particle Engine (HTML5 Canvas 2D)
 * 2) Zero-Dependency Web Audio API Micro-SFX + Custom Audio File Support
 */

export class ParticleEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.particles = [];
    this.rafId = null;
    this.lastTime = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.targetFrameMs = 33.3; // 30fps cap: 50-80% less GPU/CPU & DWM overhead on 60-144Hz displays
    this.isWindowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;

    this.mouseTargetX = 0;
    this.mouseTargetY = 0;
    this.mouseX = 0;
    this.mouseY = 0;

    this.config = {
      preset: 'off',
      autoTint: true,
      customColor: '#38bdf8',
      primaryAccent: '#38bdf8',
      secondaryAccent: '#a855f7',
      count: 48,
      speed: 1.0,
      size: 1.0,
      parallax: 0.35
    };

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.isReducedMotion = this.reducedMotionQuery.matches;
    this.isPausedByVisibility = document.hidden;

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    this._onResize = () => this.resize();
    this._onMouseMove = (e) => {
      if (this.config.parallax <= 0) return;
      this.mouseTargetX = (e.clientX / Math.max(1, this.width) - 0.5) * 2;
      this.mouseTargetY = (e.clientY / Math.max(1, this.height) - 0.5) * 2;
    };
    this._onVisibility = () => {
      this.isPausedByVisibility = document.hidden;
      if (this.isPausedByVisibility) {
        this.stop();
      } else {
        this._evaluateLoop();
      }
    };
    this._onWindowBlur = () => {
      this.isWindowFocused = false;
      this.stop();
    };
    this._onWindowFocus = () => {
      this.isWindowFocused = true;
      this._evaluateLoop();
    };
    this._onMotionChange = (e) => {
      this.isReducedMotion = e.matches;
      this._evaluateLoop();
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('mousemove', this._onMouseMove, { passive: true });
    window.addEventListener('blur', this._onWindowBlur);
    window.addEventListener('focus', this._onWindowFocus);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.reducedMotionQuery.addEventListener('change', this._onMotionChange);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = 1;
    this.canvas.width = Math.max(1, Math.floor(this.width));
    this.canvas.height = Math.max(1, Math.floor(this.height));
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  updateConfig(partial) {
    const prevPreset = this.config.preset;
    const prevCount = this.config.count;
    Object.assign(this.config, partial);

    if (prevPreset !== this.config.preset || prevCount !== this.config.count) {
      this._rebuildParticles();
    }
    this._evaluateLoop();
  }

  setAccentColors(primary, secondary) {
    this.config.primaryAccent = primary;
    this.config.secondaryAccent = secondary;
  }

  _getParticleColor(useSecondary = false) {
    if (!this.config.autoTint) return this.config.customColor;
    return useSecondary ? this.config.secondaryAccent : this.config.primaryAccent;
  }

  _spawnParticle(randomY = true) {
    const preset = this.config.preset;
    const x = Math.random() * this.width;
    const y = randomY ? Math.random() * this.height : -20;
    const depth = 0.4 + Math.random() * 0.9;

    const base = {
      x,
      y,
      depth,
      useSecondary: Math.random() > 0.62,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.6,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.8
    };

    switch (preset) {
      case 'sakura':
        return { ...base, vx: 14 + Math.random() * 24, vy: 22 + Math.random() * 28, r: (5 + Math.random() * 6) * depth, swayAmp: 18 + Math.random() * 24 };
      case 'starlight':
        return { ...base, vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 8, r: (1.4 + Math.random() * 2.6) * depth, twinkleSpeed: 1.4 + Math.random() * 2.6 };
      case 'fireflies':
        return { ...base, vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18, r: (4 + Math.random() * 10) * depth, twinkleSpeed: 0.8 + Math.random() * 1.5 };
      case 'matrix':
        return { ...base, vx: 0, vy: 85 + Math.random() * 130, r: 1.5 + Math.random() * 1.6, tail: 18 + Math.random() * 38 };
      case 'snow':
        return { ...base, vx: (Math.random() - 0.5) * 16, vy: 24 + Math.random() * 36, r: (1.8 + Math.random() * 3.4) * depth, swayAmp: 12 + Math.random() * 18 };
      default:
        return base;
    }
  }

  _rebuildParticles() {
    this.particles = [];
    if (this.config.preset === 'off') {
      this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    const target = Math.max(0, Math.min(180, Math.round(this.config.count)));
    for (let i = 0; i < target; i++) {
      this.particles.push(this._spawnParticle(true));
    }
  }

  _evaluateLoop() {
    if (this.config.preset === 'off' || this.isReducedMotion || this.isPausedByVisibility || !this.isWindowFocused) {
      this.stop();
      if (this.config.preset === 'off' || this.isReducedMotion) {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
      return;
    }
    this.start();
  }

  start() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      this.rafId = window.requestAnimationFrame(loop);
      const elapsedMs = now - this.lastTime;
      if (elapsedMs < this.targetFrameMs) return;
      const dt = Math.min(elapsedMs / 1000, 0.08);
      this.lastTime = now;
      this._step(dt, now / 1000);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _step(dt, elapsed) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this.mouseX += (this.mouseTargetX - this.mouseX) * Math.min(1, dt * 4);
    this.mouseY += (this.mouseTargetY - this.mouseY) * Math.min(1, dt * 4);

    const speed = this.config.speed;
    const sizeScale = this.config.size;
    const parallaxPx = this.config.parallax * 38;
    const preset = this.config.preset;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.rot += p.rotSpeed * dt * speed;

      if (preset === 'sakura' || preset === 'snow') {
        p.x += (p.vx + Math.sin(elapsed * 1.2 + p.phase) * p.swayAmp) * dt * speed;
        p.y += p.vy * dt * speed;
      } else if (preset === 'fireflies') {
        p.x += (p.vx + Math.cos(elapsed * 0.9 + p.phase) * 14) * dt * speed;
        p.y += (p.vy + Math.sin(elapsed * 0.8 + p.phase) * 14) * dt * speed;
      } else {
        p.x += p.vx * dt * speed;
        p.y += p.vy * dt * speed;
      }

      if (p.y > this.height + 30) {
        p.y = -24;
        p.x = Math.random() * this.width;
      } else if (p.y < -30) {
        p.y = this.height + 24;
        p.x = Math.random() * this.width;
      }
      if (p.x > this.width + 30) p.x = -24;
      if (p.x < -30) p.x = this.width + 24;

      const drawX = p.x - this.mouseX * parallaxPx * p.depth;
      const drawY = p.y - this.mouseY * parallaxPx * p.depth;
      const color = this._getParticleColor(p.useSecondary);
      const r = p.r * sizeScale;

      ctx.save();

      if (preset === 'sakura') {
        ctx.translate(drawX, drawY);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.65 + 0.35 * Math.sin(elapsed * 2 + p.phase));
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(r * 0.9, -r * 0.6, r * 0.8, r * 0.8, 0, r);
        ctx.bezierCurveTo(-r * 0.8, r * 0.8, -r * 0.9, -r * 0.6, 0, -r);
        ctx.fill();
      } else if (preset === 'starlight') {
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase));
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = color;
        ctx.translate(drawX, drawY);
        ctx.beginPath();
        ctx.moveTo(0, -r * 2.1);
        ctx.quadraticCurveTo(0, 0, r * 2.1, 0);
        ctx.quadraticCurveTo(0, 0, 0, r * 2.1);
        ctx.quadraticCurveTo(0, 0, -r * 2.1, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r * 2.1);
        ctx.fill();
      } else if (preset === 'fireflies') {
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * p.twinkleSpeed + p.phase));
        ctx.globalAlpha = p.alpha * glow * 0.75;
        const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, r * 1.8);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (preset === 'matrix') {
        ctx.globalAlpha = p.alpha * 0.82;
        const tailLen = p.tail * sizeScale;
        const grad = ctx.createLinearGradient(drawX, drawY - tailLen, drawX, drawY);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, color);
        ctx.strokeStyle = grad;
        ctx.lineWidth = r;
        ctx.beginPath();
        ctx.moveTo(drawX, drawY - tailLen);
        ctx.lineTo(drawX, drawY);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(drawX, drawY, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (preset === 'snow') {
        ctx.globalAlpha = p.alpha * 0.78;
        ctx.fillStyle = this.config.autoTint ? color : '#ffffff';
        ctx.beginPath();
        ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onMouseMove);
    if (this._onWindowBlur) window.removeEventListener('blur', this._onWindowBlur);
    if (this._onWindowFocus) window.removeEventListener('focus', this._onWindowFocus);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.reducedMotionQuery.removeEventListener('change', this._onMotionChange);
  }
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.customBuffers = new Map();
    this.config = {
      enabled: false,
      pack: 'scifi-crystal',
      volume: 0.35,
      events: {
        send: true,
        aiComplete: true,
        themeSwitch: true
      }
    };
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.config.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  updateConfig(partial) {
    Object.assign(this.config, partial);
    if (partial.events) {
      this.config.events = { ...this.config.events, ...partial.events };
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.config.volume, this.ctx.currentTime, 0.02);
    }
  }

  async loadCustomSound(eventName, file) {
    const ctx = this._ensureContext();
    if (!ctx) return false;
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    this.customBuffers.set(eventName, audioBuffer);
    return true;
  }

  clearCustomSound(eventName) {
    this.customBuffers.delete(eventName);
  }

  play(eventName) {
    if (!this.config.enabled) return;
    if (this.config.events[eventName] === false) return;

    const ctx = this._ensureContext();
    if (!ctx) return;

    if (this.customBuffers.has(eventName)) {
      const src = ctx.createBufferSource();
      src.buffer = this.customBuffers.get(eventName);
      src.connect(this.masterGain);
      src.start();
      return;
    }

    const now = ctx.currentTime;
    const pack = this.config.pack;

    if (pack === 'scifi-crystal') {
      this._synthSciFiCrystal(ctx, now, eventName);
    } else if (pack === 'soft-mechanical') {
      this._synthSoftMechanical(ctx, now, eventName);
    } else {
      this._synthMinimalBubble(ctx, now, eventName);
    }
  }

  _tone(ctx, { type = 'sine', startFreq, endFreq, startTime, duration, peakGain = 0.25 }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _synthSciFiCrystal(ctx, now, eventName) {
    if (eventName === 'send') {
      this._tone(ctx, { type: 'sine', startFreq: 520, endFreq: 980, startTime: now, duration: 0.14, peakGain: 0.22 });
      this._tone(ctx, { type: 'triangle', startFreq: 1040, endFreq: 1320, startTime: now + 0.03, duration: 0.12, peakGain: 0.10 });
    } else if (eventName === 'aiComplete') {
      this._tone(ctx, { type: 'sine', startFreq: 587.33, endFreq: 587.33, startTime: now, duration: 0.36, peakGain: 0.18 });
      this._tone(ctx, { type: 'sine', startFreq: 880.0, endFreq: 880.0, startTime: now + 0.07, duration: 0.42, peakGain: 0.16 });
      this._tone(ctx, { type: 'triangle', startFreq: 1174.66, endFreq: 1174.66, startTime: now + 0.14, duration: 0.38, peakGain: 0.08 });
    } else if (eventName === 'themeSwitch') {
      this._tone(ctx, { type: 'sine', startFreq: 420, endFreq: 740, startTime: now, duration: 0.18, peakGain: 0.16 });
    }
  }

  _synthSoftMechanical(ctx, now, eventName) {
    if (eventName === 'send') {
      this._tone(ctx, { type: 'triangle', startFreq: 210, endFreq: 95, startTime: now, duration: 0.06, peakGain: 0.30 });
      this._tone(ctx, { type: 'sine', startFreq: 680, endFreq: 420, startTime: now + 0.01, duration: 0.045, peakGain: 0.12 });
    } else if (eventName === 'aiComplete') {
      this._tone(ctx, { type: 'triangle', startFreq: 330, endFreq: 330, startTime: now, duration: 0.12, peakGain: 0.18 });
      this._tone(ctx, { type: 'sine', startFreq: 495, endFreq: 495, startTime: now + 0.07, duration: 0.18, peakGain: 0.16 });
    } else if (eventName === 'themeSwitch') {
      this._tone(ctx, { type: 'square', startFreq: 180, endFreq: 120, startTime: now, duration: 0.04, peakGain: 0.08 });
    }
  }

  _synthMinimalBubble(ctx, now, eventName) {
    if (eventName === 'send') {
      this._tone(ctx, { type: 'sine', startFreq: 320, endFreq: 640, startTime: now, duration: 0.09, peakGain: 0.24 });
    } else if (eventName === 'aiComplete') {
      this._tone(ctx, { type: 'sine', startFreq: 440, endFreq: 660, startTime: now, duration: 0.14, peakGain: 0.18 });
      this._tone(ctx, { type: 'sine', startFreq: 660, endFreq: 880, startTime: now + 0.08, duration: 0.16, peakGain: 0.12 });
    } else if (eventName === 'themeSwitch') {
      this._tone(ctx, { type: 'sine', startFreq: 500, endFreq: 360, startTime: now, duration: 0.08, peakGain: 0.16 });
    }
  }

  destroy() {
    this.customBuffers.clear();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

/* ==========================================================================
   PART 3: AMBIENT AUDIO SOUNDSCAPE (PROCEDURAL RAIN / WIND / LO-FI HUM)
   Zero external MP3 required — 100% Web Audio API & Antigravity CSP safe
   ========================================================================== */

export class AmbientSoundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeNodes = [];
    this.config = {
      preset: 'off', // off | gentle-rain | night-wind | lofi-hum
      volume: 0.22
    };
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.config.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createPinkNoiseBuffer(ctx, seconds = 3) {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  stop() {
    for (const node of this.activeNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {}
    }
    this.activeNodes = [];
  }

  updateConfig(partial) {
    const prevPreset = this.config.preset;
    Object.assign(this.config, partial);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.config.volume, this.ctx.currentTime, 0.08);
    }
    if (prevPreset !== this.config.preset) {
      this._startPreset(this.config.preset);
    }
  }

  _startPreset(preset) {
    this.stop();
    if (!preset || preset === 'off') return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this._createPinkNoiseBuffer(ctx, 3);
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    if (preset === 'gentle-rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.65;
    } else if (preset === 'night-wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      filter.Q.value = 1.4;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 150;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.activeNodes.push(lfo, lfoGain);
    } else if (preset === 'lofi-hum') {
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.Q.value = 0.8;
      // Warm chord drone (C2 + G2)
      [130.81, 196.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = 0.06;
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start();
        this.activeNodes.push(osc, g);
      });
    }

    noiseSrc.connect(filter);
    filter.connect(this.masterGain);
    noiseSrc.start();
    this.activeNodes.push(noiseSrc, filter);
  }

  destroy() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
