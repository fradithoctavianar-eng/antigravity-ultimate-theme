/**
 * theme-engine.js (v2)
 * Core Theme Engine Orchestrator:
 * - Decoupled UI_SELECTORS mapping
 * - 60fps requestAnimationFrame CSS Custom Property batcher
 * - Built-in Starter Themes with rich Ambient Backdrops (ready before uploading media)
 * - Chameleon Media Engine integration (Photo/Video + ObjectURL GC)
 * - Quick Toggles (Master, Wallpaper, Particles, Sound, Opening Animation)
 */

import {
  extractPaletteFromMedia,
  extractPaletteFromVideoFile,
  createAmbientVideoSync,
  rgbaString
} from './palette-extractor.js';
import { ParticleEngine, SoundEngine, AmbientSoundscape } from './particles-and-sfx.js';

export const UI_SELECTORS = {
  root: ':root',
  appShell: '.theme-app-shell',
  sidebar: '.theme-sidebar',
  chatFeed: '.theme-chat-feed',
  userAvatars: '.theme-avatar[data-role="user"]',
  aiAvatars: '.theme-avatar[data-role="ai"]',
  composerInput: '.theme-composer-input',
  sendButton: '.theme-send-btn'
};

export const DEFAULT_THEME_CONFIG = {
  version: '2.2.0',
  enabled: true,
  presetId: 'azure-blade',
  openingAnimation: true,
  openingEffect: 'blur-fade', // blur-fade | cyber-glitch | curtain-reveal
  zenMode: false,
  sidebarHidden: false,
  welcomeEnabled: true,
  welcomeGreeting: 'Focus locked. What are we shipping today?',
  customGreetings: [
    'Focus locked. What are we shipping today?',
    'Clean code, sharp mind. Ready to build.',
    'One problem at a time — let’s make it work cleanly.',
    'System ready. Drop your next mission.',
    'Ship fast, keep it clean. Where do we start?'
  ],
  usageHud: true,
  breathingGlow: true,
  panelOpacity: 0.85,
  taskSoundPreset: 'auto',
  typingIndicatorStyle: 'starlight-pulse', // starlight-pulse | cyber-scanline | floating-dots
  ambientBackdrop:
    'radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.30), transparent 46%), radial-gradient(circle at 82% 78%, rgba(168, 85, 247, 0.28), transparent 50%), linear-gradient(145deg, #060a14 0%, #0e172e 100%)',
  media: {
    enabled: true,
    fullWallpaper: true,
    sidebarOpacity: 0.22,
    sidebarBlur: 2,
    fullwallScrim: 0.08,
    focalX: 50,
    focalY: 50,
    zoom: 1.02,
    parallax: false,
    type: 'none',
    url: '',
    fit: 'cover',
    blurPx: 0,
    brightness: 0.85,
    scrimOpacity: 0.52,
    mood: 'vibrant-neon',
    ambientVideoSync: false,
    syncIntervalMs: 2500
  },
  palette: {
    primaryAccent: '#38bdf8',
    secondaryAccent: '#a855f7',
    accentGlow: 'rgba(56, 189, 248, 0.45)',
    surfaceBase: '#090d16',
    sidebarBg: 'rgba(11, 16, 28, 0.84)',
    modalBg: 'rgba(13, 19, 34, 0.94)',
    scrimOverlay: 'rgba(6, 10, 20, 0.45)',
    userBubbleBg: 'rgba(56, 189, 248, 0.18)',
    aiBubbleBg: 'rgba(17, 25, 43, 0.78)',
    composerBg: 'rgba(14, 21, 36, 0.86)',
    codeBlockBg: 'rgba(7, 11, 20, 0.92)',
    borderSubtle: 'rgba(148, 163, 184, 0.16)',
    borderStrong: 'rgba(56, 189, 248, 0.48)',
    textPrimary: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8'
  },
  bubbles: {
    themeId: 'starsea-sword',
    ornamentsEnabled: true,
    ornament: 'starsea-sword',
    linkStyles: false,
    density: 'comfortable',
    maxWidth: 820,
    frostMode: 'static',
    user: {
      style: 'tinted-glass',
      radius: 18,
      asymmetricTail: true,
      borderWidth: 1,
      bgOpacity: 0.22,
      glowIntensity: 0.35
    },
    ai: {
      style: 'neon-edge-glow',
      radius: 16,
      asymmetricTail: false,
      borderWidth: 1,
      bgOpacity: 0.78,
      glowIntensity: 0.28
    },
    avatar: {
      showUser: true,
      showAi: true,
      shape: 'squircle',
      size: 36,
      neonRing: true,
      userUrl: '',
      aiUrl: ''
    }
  },
  composer: {
    layout: 'floating-card',
    bgOpacity: 0.84,
    idleBorderOpacity: 0.28,
    focusEffect: 'rotating-gradient',
    textColor: '#f8fafc',
    placeholderColor: '#94a3b8',
    caretColor: '#38bdf8',
    pillStyle: 'glass',
    sendButtonShape: 'rounded',
    sendButtonGradient: true,
    syncOrnaments: true
  },
  particles: {
    preset: 'starlight',
    autoTint: true,
    customColor: '#38bdf8',
    count: 48,
    speed: 1.0,
    size: 1.0,
    parallax: 0.35
  },
  typography: {
    uiFont: 'Inter, system-ui, -apple-system, sans-serif',
    chatFont: 'Inter, system-ui, -apple-system, sans-serif',
    codeFont: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
    fontScale: 1.0,
    lineHeight: 1.6,
    codeLigatures: true,
    customFonts: []
  },
  audio: {
    enabled: false,
    pack: 'scifi-crystal',
    volume: 0.35,
    ambientPreset: 'off', // off | gentle-rain | night-wind | lofi-hum
    ambientVolume: 0.22,
    events: {
      send: true,
      aiComplete: true,
      themeSwitch: true
    }
  }
};

export const BUILT_IN_PRESETS = [
  /* --- FEATURED LIVE WALLPAPER (FREE EDITION) --- */
  {
    id: 'azure-blade',
    name: 'Azure Blade [Live]',
    tag: 'Glowing Katana · Cyan',
    category: 'cyber',
    bundledVideo: './assets/wallpapers/azure-blade.mp4',
    swatches: ['#38bdf8', '#818cf8', '#060c1a'],
    previewGradient: 'linear-gradient(135deg, #060c1a 0%, #0c4a6e 52%, #38bdf8 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 35% 58%, rgba(56, 189, 248, 0.34), transparent 48%), radial-gradient(circle at 75% 24%, rgba(129, 140, 248, 0.28), transparent 48%), linear-gradient(165deg, #091529 0%, #050914 100%)',
      palette: {
        primaryAccent: '#38bdf8',
        secondaryAccent: '#818cf8',
        accentGlow: 'rgba(56, 189, 248, 0.46)',
        surfaceBase: '#060c1a',
        sidebarBg: 'rgba(8, 15, 30, 0.42)',
        modalBg: 'rgba(8, 15, 30, 0.96)',
        scrimOverlay: 'rgba(6, 12, 24, 0.36)',
        userBubbleBg: 'rgba(56, 189, 248, 0.22)',
        aiBubbleBg: 'rgba(9, 16, 32, 0.78)',
        composerBg: 'rgba(10, 18, 36, 0.84)',
        codeBlockBg: 'rgba(6, 11, 22, 0.92)',
        borderSubtle: 'rgba(56, 189, 248, 0.22)',
        borderStrong: 'rgba(56, 189, 248, 0.58)',
        textPrimary: '#f0f9ff',
        textSecondary: '#bae6fd',
        textMuted: '#7dd3fc'
      },
      bubbles: {
        themeId: 'starsea-sword',
        ornamentsEnabled: true,
        ornament: 'starsea-sword',
        user: { style: 'tinted-glass', radius: 16, asymmetricTail: false, glowIntensity: 0.42 },
        ai: { style: 'neon-edge-glow', radius: 16, asymmetricTail: false, glowIntensity: 0.34 }
      },
      composer: { layout: 'floating-card', focusEffect: 'rotating-gradient', textColor: '#f0f9ff', caretColor: '#38bdf8' },
      particles: { preset: 'starlight', autoTint: true, count: 52 }
    }
  },
  /* --- ANIME & FANTASY --- */
  {
    id: 'starsea-sword',
    name: 'Starsea Sword',
    tag: 'Cyan & Violet',
    category: 'fantasy',
    swatches: ['#38bdf8', '#a855f7', '#090d16'],
    previewGradient: 'linear-gradient(135deg, #0b1630 0%, #1d2b53 50%, #3b1c5a 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.30), transparent 46%), radial-gradient(circle at 82% 78%, rgba(168, 85, 247, 0.28), transparent 50%), linear-gradient(145deg, #060a14 0%, #0e172e 100%)',
      palette: { ...DEFAULT_THEME_CONFIG.palette },
      bubbles: {
        themeId: 'starsea-sword',
        ornamentsEnabled: true,
        ornament: 'starsea-sword',
        user: { style: 'tinted-glass', radius: 16, asymmetricTail: false, glowIntensity: 0.38 },
        ai: { style: 'neon-edge-glow', radius: 16, asymmetricTail: false, glowIntensity: 0.32 }
      },
      composer: { layout: 'floating-card', focusEffect: 'rotating-gradient', textColor: '#f8fafc', caretColor: '#38bdf8' },
      particles: { preset: 'starlight', autoTint: true, count: 50 }
    }
  },
  {
    id: 'frost-kitsune',
    name: 'Frost Kitsune',
    tag: 'Winter Lavender',
    category: 'fantasy',
    swatches: ['#a78bfa', '#38bdf8', '#15132b'],
    previewGradient: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 52%, #7dd3fc 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 22% 18%, rgba(167, 139, 250, 0.34), transparent 48%), radial-gradient(circle at 82% 80%, rgba(125, 211, 252, 0.28), transparent 50%), linear-gradient(150deg, #111026 0%, #241b47 100%)',
      palette: {
        primaryAccent: '#a78bfa',
        secondaryAccent: '#7dd3fc',
        accentGlow: 'rgba(167, 139, 250, 0.48)',
        surfaceBase: '#15132b',
        sidebarBg: 'rgba(20, 18, 42, 0.80)',
        modalBg: 'rgba(22, 19, 46, 0.94)',
        scrimOverlay: 'rgba(14, 12, 32, 0.38)',
        userBubbleBg: 'rgba(167, 139, 250, 0.22)',
        aiBubbleBg: 'rgba(28, 24, 56, 0.78)',
        composerBg: 'rgba(24, 20, 48, 0.86)',
        codeBlockBg: 'rgba(12, 10, 28, 0.92)',
        borderSubtle: 'rgba(196, 181, 253, 0.22)',
        borderStrong: 'rgba(167, 139, 250, 0.56)',
        textPrimary: '#f5f3ff',
        textSecondary: '#ddd6fe',
        textMuted: '#a5b4fc'
      },
      bubbles: {
        themeId: 'frost-kitsune',
        ornamentsEnabled: true,
        ornament: 'frost-kitsune',
        user: { style: 'gradient-mesh', radius: 18, asymmetricTail: false, glowIntensity: 0.38 },
        ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, glowIntensity: 0.30 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#f5f3ff', caretColor: '#a78bfa' },
      particles: { preset: 'snow', autoTint: false, customColor: '#e0f2fe', count: 48, speed: 0.75 }
    }
  },
  {
    id: 'sakura-twilight',
    name: 'Sakura Twilight',
    tag: 'Blossom Dusk',
    category: 'fantasy',
    swatches: ['#f472b6', '#c084fc', '#1a1025'],
    previewGradient: 'linear-gradient(135deg, #271336 0%, #521f4b 55%, #8a3465 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 22% 18%, rgba(244, 114, 182, 0.32), transparent 48%), radial-gradient(circle at 80% 84%, rgba(192, 132, 252, 0.28), transparent 52%), linear-gradient(155deg, #160c21 0%, #2a1537 100%)',
      palette: {
        primaryAccent: '#f472b6',
        secondaryAccent: '#c084fc',
        accentGlow: 'rgba(244, 114, 182, 0.42)',
        surfaceBase: '#1a1025',
        sidebarBg: 'rgba(28, 17, 40, 0.84)',
        modalBg: 'rgba(30, 18, 44, 0.94)',
        scrimOverlay: 'rgba(20, 11, 30, 0.42)',
        userBubbleBg: 'rgba(244, 114, 182, 0.22)',
        aiBubbleBg: 'rgba(34, 21, 50, 0.78)',
        composerBg: 'rgba(30, 18, 44, 0.86)',
        codeBlockBg: 'rgba(18, 10, 28, 0.92)',
        borderSubtle: 'rgba(244, 114, 182, 0.20)',
        borderStrong: 'rgba(244, 114, 182, 0.52)',
        textPrimary: '#fdf2f8',
        textSecondary: '#e9d5ff',
        textMuted: '#c4b5fd'
      },
      bubbles: {
        themeId: 'sakura-shrine',
        ornamentsEnabled: true,
        ornament: 'sakura-petal',
        user: { style: 'gradient-mesh', radius: 22, asymmetricTail: true, glowIntensity: 0.35 },
        ai: { style: 'tinted-glass', radius: 20, asymmetricTail: true, glowIntensity: 0.25 }
      },
      composer: { layout: 'floating-pill', focusEffect: 'breathing-halo', textColor: '#fdf2f8', caretColor: '#f472b6' },
      particles: { preset: 'sakura', autoTint: true, count: 40, speed: 0.9 }
    }
  },
  {
    id: 'celestia-gold',
    name: 'Celestia Gold',
    tag: 'Royal Amber',
    category: 'fantasy',
    swatches: ['#fbbf24', '#f59e0b', '#14100a'],
    previewGradient: 'linear-gradient(135deg, #1c1509 0%, #452f0c 55%, #855a14 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(251, 191, 36, 0.26), transparent 46%), radial-gradient(circle at 84% 78%, rgba(245, 158, 11, 0.20), transparent 50%), linear-gradient(155deg, #120d07 0%, #24190c 100%)',
      palette: {
        primaryAccent: '#fbbf24',
        secondaryAccent: '#fde68a',
        accentGlow: 'rgba(251, 191, 36, 0.42)',
        surfaceBase: '#14100a',
        sidebarBg: 'rgba(24, 18, 10, 0.88)',
        modalBg: 'rgba(26, 20, 12, 0.95)',
        scrimOverlay: 'rgba(14, 10, 5, 0.45)',
        userBubbleBg: 'rgba(251, 191, 36, 0.16)',
        aiBubbleBg: 'rgba(28, 22, 14, 0.82)',
        composerBg: 'rgba(24, 18, 12, 0.88)',
        codeBlockBg: 'rgba(12, 9, 5, 0.94)',
        borderSubtle: 'rgba(251, 191, 36, 0.18)',
        borderStrong: 'rgba(251, 191, 36, 0.56)',
        textPrimary: '#fefce8',
        textSecondary: '#fde68a',
        textMuted: '#d6b97b'
      },
      bubbles: {
        themeId: 'royal-celestial',
        ornamentsEnabled: true,
        ornament: 'royal-celestial',
        user: { style: 'ornate-double-frame', radius: 12, asymmetricTail: false, glowIntensity: 0.36 },
        ai: { style: 'ornate-double-frame', radius: 12, asymmetricTail: false, glowIntensity: 0.30 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#fefce8', caretColor: '#fbbf24' },
      particles: { preset: 'fireflies', autoTint: true, count: 36, speed: 0.7 }
    }
  },
  {
    id: 'abyssal-eclipse',
    name: 'Abyssal Eclipse',
    tag: 'Arcane Violet',
    category: 'fantasy',
    swatches: ['#c084fc', '#e879f9', '#11081f'],
    previewGradient: 'linear-gradient(135deg, #11081f 0%, #3b0764 55%, #6b21a8 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 24%, rgba(192, 132, 252, 0.28), transparent 48%), radial-gradient(circle at 80% 78%, rgba(232, 121, 249, 0.22), transparent 50%), linear-gradient(160deg, #0b0514 0%, #1d0c33 100%)',
      palette: {
        primaryAccent: '#c084fc',
        secondaryAccent: '#e879f9',
        accentGlow: 'rgba(192, 132, 252, 0.48)',
        surfaceBase: '#11081f',
        sidebarBg: 'rgba(18, 9, 32, 0.88)',
        modalBg: 'rgba(20, 10, 36, 0.95)',
        scrimOverlay: 'rgba(10, 4, 20, 0.48)',
        userBubbleBg: 'rgba(192, 132, 252, 0.18)',
        aiBubbleBg: 'rgba(25, 13, 44, 0.82)',
        composerBg: 'rgba(20, 10, 36, 0.88)',
        codeBlockBg: 'rgba(10, 5, 20, 0.94)',
        borderSubtle: 'rgba(192, 132, 252, 0.18)',
        borderStrong: 'rgba(192, 132, 252, 0.54)',
        textPrimary: '#faf5ff',
        textSecondary: '#e9d5ff',
        textMuted: '#a78bfa'
      },
      bubbles: {
        themeId: 'abyss-arcane',
        ornamentsEnabled: true,
        ornament: 'abyss-arcane',
        user: { style: 'gradient-mesh', radius: 16, asymmetricTail: false, glowIntensity: 0.44 },
        ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, glowIntensity: 0.34 }
      },
      composer: { layout: 'floating-card', focusEffect: 'rotating-gradient', textColor: '#faf5ff', caretColor: '#c084fc' },
      particles: { preset: 'starlight', autoTint: true, count: 44, speed: 0.85 }
    }
  },
  {
    id: 'crimson-shrine',
    name: 'Crimson Shrine',
    tag: 'Torii Red & Gold',
    category: 'fantasy',
    swatches: ['#f43f5e', '#fbbf24', '#1a0a10'],
    previewGradient: 'linear-gradient(135deg, #1f0910 0%, #5c1224 55%, #9f1239 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 22%, rgba(244, 63, 94, 0.28), transparent 46%), radial-gradient(circle at 82% 80%, rgba(251, 191, 36, 0.20), transparent 50%), linear-gradient(155deg, #14070b 0%, #2b0d17 100%)',
      palette: {
        primaryAccent: '#f43f5e',
        secondaryAccent: '#fbbf24',
        accentGlow: 'rgba(244, 63, 94, 0.46)',
        surfaceBase: '#1a0a10',
        sidebarBg: 'rgba(28, 10, 16, 0.88)',
        modalBg: 'rgba(30, 12, 18, 0.95)',
        scrimOverlay: 'rgba(16, 5, 9, 0.46)',
        userBubbleBg: 'rgba(244, 63, 94, 0.20)',
        aiBubbleBg: 'rgba(34, 14, 21, 0.82)',
        composerBg: 'rgba(28, 11, 17, 0.88)',
        codeBlockBg: 'rgba(16, 6, 10, 0.94)',
        borderSubtle: 'rgba(244, 63, 94, 0.20)',
        borderStrong: 'rgba(244, 63, 94, 0.56)',
        textPrimary: '#fff1f2',
        textSecondary: '#fecdd3',
        textMuted: '#fda4af'
      },
      bubbles: {
        themeId: 'crimson-torii',
        ornamentsEnabled: true,
        ornament: 'crimson-torii',
        user: { style: 'tinted-glass', radius: 14, asymmetricTail: false, glowIntensity: 0.40 },
        ai: { style: 'tinted-glass', radius: 14, asymmetricTail: false, glowIntensity: 0.30 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#fff1f2', caretColor: '#f43f5e' },
      particles: { preset: 'sakura', autoTint: true, count: 36, speed: 0.85 }
    }
  },

  /* --- CYBER & NEON --- */
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    tag: 'Magenta & Teal',
    category: 'cyber',
    swatches: ['#ff2a85', '#00f5d4', '#0d0718'],
    previewGradient: 'linear-gradient(135deg, #120624 0%, #4b0d3f 55%, #0a4d57 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 15% 25%, rgba(255, 42, 133, 0.30), transparent 44%), radial-gradient(circle at 86% 76%, rgba(0, 245, 212, 0.24), transparent 48%), linear-gradient(160deg, #090414 0%, #170a2b 100%)',
      palette: {
        primaryAccent: '#ff2a85',
        secondaryAccent: '#00f5d4',
        accentGlow: 'rgba(255, 42, 133, 0.55)',
        surfaceBase: '#0d0718',
        sidebarBg: 'rgba(15, 8, 28, 0.88)',
        modalBg: 'rgba(18, 10, 34, 0.95)',
        scrimOverlay: 'rgba(9, 4, 18, 0.48)',
        userBubbleBg: 'rgba(255, 42, 133, 0.20)',
        aiBubbleBg: 'rgba(20, 12, 38, 0.82)',
        composerBg: 'rgba(16, 9, 32, 0.88)',
        codeBlockBg: 'rgba(9, 5, 19, 0.94)',
        borderSubtle: 'rgba(0, 245, 212, 0.20)',
        borderStrong: 'rgba(255, 42, 133, 0.65)',
        textPrimary: '#fdf2f8',
        textSecondary: '#e2d9f3',
        textMuted: '#a78bfa'
      },
      bubbles: {
        themeId: 'cyber-hud',
        ornamentsEnabled: true,
        ornament: 'cyber-hud',
        user: { style: 'neon-edge-glow', radius: 4, asymmetricTail: false, glowIntensity: 0.65 },
        ai: { style: 'neon-edge-glow', radius: 4, asymmetricTail: false, glowIntensity: 0.45 }
      },
      composer: { layout: 'cyber-dual-frame', focusEffect: 'rotating-gradient', textColor: '#fdf2f8', caretColor: '#00f5d4' },
      particles: { preset: 'matrix', autoTint: true, count: 44, speed: 1.15 }
    }
  },
  {
    id: 'synthwave-84',
    name: "Synthwave '84",
    tag: 'Sunset Retro',
    category: 'cyber',
    swatches: ['#f97316', '#ec4899', '#1b0f2e'],
    previewGradient: 'linear-gradient(135deg, #1b0f2e 0%, #6d1b5c 52%, #f97316 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(249, 115, 22, 0.28), transparent 46%), radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.28), transparent 50%), linear-gradient(160deg, #140b24 0%, #2a1242 100%)',
      palette: {
        primaryAccent: '#f97316',
        secondaryAccent: '#ec4899',
        accentGlow: 'rgba(249, 115, 22, 0.48)',
        surfaceBase: '#1b0f2e',
        sidebarBg: 'rgba(24, 13, 42, 0.88)',
        modalBg: 'rgba(28, 15, 48, 0.95)',
        scrimOverlay: 'rgba(16, 8, 28, 0.46)',
        userBubbleBg: 'rgba(249, 115, 22, 0.18)',
        aiBubbleBg: 'rgba(32, 18, 54, 0.82)',
        composerBg: 'rgba(26, 14, 46, 0.88)',
        codeBlockBg: 'rgba(14, 8, 26, 0.94)',
        borderSubtle: 'rgba(236, 72, 153, 0.22)',
        borderStrong: 'rgba(249, 115, 22, 0.58)',
        textPrimary: '#fff7ed',
        textSecondary: '#fed7aa',
        textMuted: '#f472b6'
      },
      bubbles: {
        themeId: 'synth-retro',
        ornamentsEnabled: true,
        ornament: 'synth-retro',
        user: { style: 'gradient-mesh', radius: 10, asymmetricTail: false, glowIntensity: 0.45 },
        ai: { style: 'tinted-glass', radius: 10, asymmetricTail: false, glowIntensity: 0.35 }
      },
      composer: { layout: 'cyber-dual-frame', focusEffect: 'rotating-gradient', textColor: '#fff7ed', caretColor: '#f97316' },
      particles: { preset: 'starlight', autoTint: true, count: 42, speed: 1.0 }
    }
  },
  {
    id: 'matrix-hacker',
    name: 'Matrix Pulse',
    tag: 'Phosphor Green',
    category: 'cyber',
    swatches: ['#22c55e', '#10b981', '#030d07'],
    previewGradient: 'linear-gradient(135deg, #030d07 0%, #063318 60%, #15803d 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(34, 197, 94, 0.22), transparent 48%), linear-gradient(180deg, #020a05 0%, #06180d 100%)',
      palette: {
        primaryAccent: '#22c55e',
        secondaryAccent: '#4ade80',
        accentGlow: 'rgba(34, 197, 94, 0.46)',
        surfaceBase: '#030d07',
        sidebarBg: 'rgba(4, 16, 9, 0.92)',
        modalBg: 'rgba(6, 20, 12, 0.96)',
        scrimOverlay: 'rgba(2, 10, 5, 0.52)',
        userBubbleBg: 'rgba(34, 197, 94, 0.16)',
        aiBubbleBg: 'rgba(7, 22, 13, 0.86)',
        composerBg: 'rgba(5, 18, 10, 0.92)',
        codeBlockBg: '#020804',
        borderSubtle: 'rgba(34, 197, 94, 0.20)',
        borderStrong: 'rgba(34, 197, 94, 0.58)',
        textPrimary: '#dcfce7',
        textSecondary: '#bbf7d0',
        textMuted: '#4ade80'
      },
      bubbles: {
        themeId: 'terminal-ide',
        ornamentsEnabled: false,
        ornament: 'none',
        user: { style: 'terminal-ide', radius: 4, asymmetricTail: false, glowIntensity: 0.30 },
        ai: { style: 'terminal-ide', radius: 4, asymmetricTail: false, glowIntensity: 0.22 }
      },
      composer: { layout: 'cyber-dual-frame', focusEffect: 'crisp-ring', textColor: '#dcfce7', caretColor: '#22c55e' },
      particles: { preset: 'matrix', autoTint: true, count: 55, speed: 1.2 }
    }
  },
  {
    id: 'solar-flare',
    name: 'Solar Flare',
    tag: 'Magma & Ember',
    category: 'cyber',
    swatches: ['#fb923c', '#ef4444', '#160906'],
    previewGradient: 'linear-gradient(135deg, #1a0905 0%, #7c2d12 55%, #ea580c 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 22%, rgba(251, 146, 60, 0.28), transparent 46%), radial-gradient(circle at 82% 78%, rgba(239, 68, 68, 0.24), transparent 50%), linear-gradient(155deg, #140704 0%, #291009 100%)',
      palette: {
        primaryAccent: '#fb923c',
        secondaryAccent: '#ef4444',
        accentGlow: 'rgba(251, 146, 60, 0.46)',
        surfaceBase: '#160906',
        sidebarBg: 'rgba(24, 10, 6, 0.88)',
        modalBg: 'rgba(28, 12, 8, 0.95)',
        scrimOverlay: 'rgba(14, 5, 3, 0.48)',
        userBubbleBg: 'rgba(251, 146, 60, 0.18)',
        aiBubbleBg: 'rgba(32, 14, 9, 0.82)',
        composerBg: 'rgba(26, 11, 7, 0.88)',
        codeBlockBg: 'rgba(14, 6, 4, 0.94)',
        borderSubtle: 'rgba(251, 146, 60, 0.18)',
        borderStrong: 'rgba(251, 146, 60, 0.56)',
        textPrimary: '#fff7ed',
        textSecondary: '#ffedd5',
        textMuted: '#fdba74'
      },
      bubbles: {
        themeId: 'cyber-hud',
        ornamentsEnabled: true,
        ornament: 'cyber-hud',
        user: { style: 'neon-edge-glow', radius: 6, asymmetricTail: false, glowIntensity: 0.48 },
        ai: { style: 'tinted-glass', radius: 6, asymmetricTail: false, glowIntensity: 0.34 }
      },
      composer: { layout: 'floating-card', focusEffect: 'rotating-gradient', textColor: '#fff7ed', caretColor: '#fb923c' },
      particles: { preset: 'fireflies', autoTint: true, count: 40, speed: 1.05 }
    }
  },

  /* --- MINIMAL & DARK --- */
  {
    id: 'oled-pitch-black',
    name: 'OLED Pitch Black',
    tag: 'True Black Eco',
    category: 'dark',
    swatches: ['#22d3ee', '#818cf8', '#000000'],
    previewGradient: 'linear-gradient(135deg, #000000 0%, #090d14 70%, #0e2430 100%)',
    patch: {
      ambientBackdrop: 'linear-gradient(180deg, #000000 0%, #04060a 100%)',
      palette: {
        primaryAccent: '#22d3ee',
        secondaryAccent: '#818cf8',
        accentGlow: 'rgba(34, 211, 238, 0.32)',
        surfaceBase: '#000000',
        sidebarBg: 'rgba(5, 5, 8, 0.96)',
        modalBg: 'rgba(8, 10, 14, 0.98)',
        scrimOverlay: 'rgba(0, 0, 0, 0.62)',
        userBubbleBg: 'rgba(34, 211, 238, 0.14)',
        aiBubbleBg: 'rgba(10, 12, 16, 0.92)',
        composerBg: 'rgba(8, 10, 14, 0.95)',
        codeBlockBg: '#040507',
        borderSubtle: 'rgba(255, 255, 255, 0.11)',
        borderStrong: 'rgba(34, 211, 238, 0.42)',
        textPrimary: '#f8fafc',
        textSecondary: '#cbd5e1',
        textMuted: '#64748b'
      },
      bubbles: {
        themeId: 'clean-glass',
        ornamentsEnabled: false,
        ornament: 'none',
        frostMode: 'off',
        user: { style: 'minimal-outline', radius: 14, glowIntensity: 0.15 },
        ai: { style: 'solid-clean', radius: 14, glowIntensity: 0.1 }
      },
      composer: { layout: 'docked-full', focusEffect: 'crisp-ring', textColor: '#f8fafc', caretColor: '#22d3ee' },
      particles: { preset: 'off', count: 0 }
    }
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    tag: 'Pastel Mauve',
    category: 'dark',
    swatches: ['#cba6f7', '#89b4fa', '#1e1e2e'],
    previewGradient: 'linear-gradient(135deg, #1e1e2e 0%, #313244 55%, #493b63 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 25%, rgba(203, 166, 247, 0.22), transparent 50%), radial-gradient(circle at 80% 75%, rgba(137, 180, 250, 0.20), transparent 50%), #1e1e2e',
      palette: {
        primaryAccent: '#cba6f7',
        secondaryAccent: '#89b4fa',
        accentGlow: 'rgba(203, 166, 247, 0.38)',
        surfaceBase: '#1e1e2e',
        sidebarBg: 'rgba(24, 24, 37, 0.90)',
        modalBg: 'rgba(30, 30, 46, 0.96)',
        scrimOverlay: 'rgba(17, 17, 27, 0.42)',
        userBubbleBg: 'rgba(203, 166, 247, 0.18)',
        aiBubbleBg: 'rgba(49, 50, 68, 0.80)',
        composerBg: 'rgba(36, 36, 54, 0.88)',
        codeBlockBg: 'rgba(17, 17, 27, 0.94)',
        borderSubtle: 'rgba(186, 194, 222, 0.16)',
        borderStrong: 'rgba(203, 166, 247, 0.50)',
        textPrimary: '#cdd6f4',
        textSecondary: '#bac2de',
        textMuted: '#a6adc8'
      },
      bubbles: {
        themeId: 'clean-glass',
        ornamentsEnabled: false,
        ornament: 'none',
        user: { style: 'tinted-glass', radius: 16, asymmetricTail: true },
        ai: { style: 'solid-clean', radius: 16, asymmetricTail: false }
      },
      composer: { layout: 'floating-card', focusEffect: 'crisp-ring', textColor: '#cdd6f4', caretColor: '#cba6f7' },
      particles: { preset: 'fireflies', autoTint: true, count: 32, speed: 0.7 }
    }
  },
  {
    id: 'nordic-aurora',
    name: 'Nordic Aurora',
    tag: 'Arctic Snow',
    category: 'dark',
    swatches: ['#88c0d0', '#a3be8c', '#2e3440'],
    previewGradient: 'linear-gradient(135deg, #242933 0%, #3b4252 55%, #466875 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 25% 18%, rgba(136, 192, 208, 0.25), transparent 50%), radial-gradient(circle at 80% 80%, rgba(163, 190, 140, 0.18), transparent 52%), #242933',
      palette: {
        primaryAccent: '#88c0d0',
        secondaryAccent: '#a3be8c',
        accentGlow: 'rgba(136, 192, 208, 0.38)',
        surfaceBase: '#242933',
        sidebarBg: 'rgba(46, 52, 64, 0.88)',
        modalBg: 'rgba(46, 52, 64, 0.95)',
        scrimOverlay: 'rgba(30, 35, 44, 0.42)',
        userBubbleBg: 'rgba(136, 192, 208, 0.18)',
        aiBubbleBg: 'rgba(59, 66, 82, 0.82)',
        composerBg: 'rgba(46, 52, 64, 0.88)',
        codeBlockBg: 'rgba(34, 39, 49, 0.94)',
        borderSubtle: 'rgba(216, 222, 233, 0.15)',
        borderStrong: 'rgba(136, 192, 208, 0.48)',
        textPrimary: '#eceff4',
        textSecondary: '#d8dee9',
        textMuted: '#9aa5b8'
      },
      bubbles: {
        themeId: 'frost-kitsune',
        ornamentsEnabled: true,
        ornament: 'frost-kitsune',
        user: { style: 'tinted-glass', radius: 14 },
        ai: { style: 'tinted-glass', radius: 14 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#eceff4', caretColor: '#88c0d0' },
      particles: { preset: 'snow', autoTint: false, customColor: '#e5e9f0', count: 44, speed: 0.8 }
    }
  },
  {
    id: 'emerald-zen',
    name: 'Emerald Zen',
    tag: 'Forest Jade',
    category: 'dark',
    swatches: ['#34d399', '#fbbf24', '#071a14'],
    previewGradient: 'linear-gradient(135deg, #061712 0%, #0f3d2e 60%, #1c5c43 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 22%, rgba(52, 211, 153, 0.26), transparent 48%), radial-gradient(circle at 82% 82%, rgba(251, 191, 36, 0.16), transparent 50%), #071a14',
      palette: {
        primaryAccent: '#34d399',
        secondaryAccent: '#fbbf24',
        accentGlow: 'rgba(52, 211, 153, 0.40)',
        surfaceBase: '#071a14',
        sidebarBg: 'rgba(9, 28, 22, 0.88)',
        modalBg: 'rgba(10, 34, 26, 0.95)',
        scrimOverlay: 'rgba(4, 16, 12, 0.44)',
        userBubbleBg: 'rgba(52, 211, 153, 0.18)',
        aiBubbleBg: 'rgba(13, 38, 30, 0.82)',
        composerBg: 'rgba(10, 31, 24, 0.88)',
        codeBlockBg: 'rgba(5, 18, 14, 0.94)',
        borderSubtle: 'rgba(167, 243, 208, 0.16)',
        borderStrong: 'rgba(52, 211, 153, 0.50)',
        textPrimary: '#ecfdf5',
        textSecondary: '#d1fae5',
        textMuted: '#6ee7b7'
      },
      bubbles: {
        themeId: 'jade-sanctuary',
        ornamentsEnabled: true,
        ornament: 'jade-lotus',
        user: { style: 'gradient-mesh', radius: 18 },
        ai: { style: 'tinted-glass', radius: 16 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#ecfdf5', caretColor: '#34d399' },
      particles: { preset: 'fireflies', autoTint: true, count: 40, speed: 0.75 }
    }
  },

  /* --- LIGHT & PASTEL --- */
  {
    id: 'clean-daylight',
    name: 'Clean Daylight',
    tag: 'Light Frost',
    category: 'light',
    swatches: ['#2563eb', '#7c3aed', '#f8fafc'],
    previewGradient: 'linear-gradient(135deg, #eef2ff 0%, #e0f2fe 55%, #f8fafc 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 18%, rgba(37, 99, 235, 0.12), transparent 46%), radial-gradient(circle at 82% 80%, rgba(124, 58, 237, 0.10), transparent 48%), #f8fafc',
      palette: {
        primaryAccent: '#2563eb',
        secondaryAccent: '#7c3aed',
        accentGlow: 'rgba(37, 99, 235, 0.28)',
        surfaceBase: '#f8fafc',
        sidebarBg: 'rgba(241, 245, 249, 0.92)',
        modalBg: 'rgba(255, 255, 255, 0.96)',
        scrimOverlay: 'rgba(248, 250, 252, 0.35)',
        userBubbleBg: 'rgba(37, 99, 235, 0.12)',
        aiBubbleBg: 'rgba(255, 255, 255, 0.92)',
        composerBg: 'rgba(255, 255, 255, 0.95)',
        codeBlockBg: 'rgba(241, 245, 249, 0.96)',
        borderSubtle: 'rgba(15, 23, 42, 0.12)',
        borderStrong: 'rgba(37, 99, 235, 0.42)',
        textPrimary: '#0f172a',
        textSecondary: '#334155',
        textMuted: '#64748b'
      },
      bubbles: {
        themeId: 'clean-glass',
        ornamentsEnabled: false,
        ornament: 'none',
        frostMode: 'static',
        user: { style: 'tinted-glass', radius: 18, glowIntensity: 0.15 },
        ai: { style: 'solid-clean', radius: 16, glowIntensity: 0.1 }
      },
      composer: {
        layout: 'floating-card',
        focusEffect: 'crisp-ring',
        textColor: '#0f172a',
        placeholderColor: '#64748b',
        caretColor: '#2563eb'
      },
      particles: { preset: 'off', count: 0 }
    }
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    tag: 'Cream & Sage',
    category: 'light',
    swatches: ['#16a34a', '#ca8a04', '#f7f5ee'],
    previewGradient: 'linear-gradient(135deg, #f7f5ee 0%, #dcfce7 55%, #bbf7d0 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(22, 163, 74, 0.12), transparent 48%), radial-gradient(circle at 82% 82%, rgba(202, 138, 4, 0.10), transparent 50%), #f7f5ee',
      palette: {
        primaryAccent: '#16a34a',
        secondaryAccent: '#ca8a04',
        accentGlow: 'rgba(22, 163, 74, 0.25)',
        surfaceBase: '#f7f5ee',
        sidebarBg: 'rgba(242, 239, 228, 0.92)',
        modalBg: 'rgba(252, 250, 245, 0.97)',
        scrimOverlay: 'rgba(247, 245, 238, 0.35)',
        userBubbleBg: 'rgba(22, 163, 74, 0.12)',
        aiBubbleBg: 'rgba(255, 255, 255, 0.92)',
        composerBg: 'rgba(255, 255, 255, 0.95)',
        codeBlockBg: 'rgba(240, 237, 226, 0.96)',
        borderSubtle: 'rgba(20, 40, 28, 0.12)',
        borderStrong: 'rgba(22, 163, 74, 0.42)',
        textPrimary: '#14291c',
        textSecondary: '#2d4a38',
        textMuted: '#5a7363'
      },
      bubbles: {
        themeId: 'jade-sanctuary',
        ornamentsEnabled: true,
        ornament: 'jade-lotus',
        frostMode: 'static',
        user: { style: 'tinted-glass', radius: 18, glowIntensity: 0.14 },
        ai: { style: 'solid-clean', radius: 16, glowIntensity: 0.10 }
      },
      composer: {
        layout: 'floating-card',
        focusEffect: 'crisp-ring',
        textColor: '#14291c',
        placeholderColor: '#5a7363',
        caretColor: '#16a34a'
      },
      particles: { preset: 'off', count: 0 }
    }
  },
  {
    id: 'ocean-abyss',
    name: 'Ocean Abyss',
    tag: 'Deep Sea Cyan',
    category: 'dark',
    swatches: ['#0ea5e9', '#38bdf8', '#04121f'],
    previewGradient: 'linear-gradient(135deg, #04121f 0%, #0c3559 55%, #0284c7 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(14, 165, 233, 0.28), transparent 48%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.22), transparent 50%), linear-gradient(160deg, #030e19 0%, #09243d 100%)',
      palette: {
        primaryAccent: '#0ea5e9',
        secondaryAccent: '#38bdf8',
        accentGlow: 'rgba(14, 165, 233, 0.45)',
        surfaceBase: '#04121f',
        sidebarBg: 'rgba(6, 20, 34, 0.88)',
        modalBg: 'rgba(8, 24, 42, 0.95)',
        scrimOverlay: 'rgba(3, 12, 22, 0.46)',
        userBubbleBg: 'rgba(14, 165, 233, 0.20)',
        aiBubbleBg: 'rgba(9, 28, 48, 0.82)',
        composerBg: 'rgba(7, 22, 38, 0.88)',
        codeBlockBg: 'rgba(3, 11, 20, 0.94)',
        borderSubtle: 'rgba(125, 211, 252, 0.18)',
        borderStrong: 'rgba(14, 165, 233, 0.56)',
        textPrimary: '#f0f9ff',
        textSecondary: '#bae6fd',
        textMuted: '#7dd3fc'
      },
      bubbles: {
        themeId: 'ocean-coral',
        ornamentsEnabled: true,
        ornament: 'ocean-coral',
        user: { style: 'tinted-glass', radius: 16, asymmetricTail: true, glowIntensity: 0.36 },
        ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, glowIntensity: 0.28 }
      },
      composer: { layout: 'floating-card', focusEffect: 'breathing-halo', textColor: '#f0f9ff', caretColor: '#38bdf8' },
      particles: { preset: 'fireflies', autoTint: true, count: 40, speed: 0.7 }
    }
  },
  {
    id: 'dracula-velvet',
    name: 'Dracula Velvet',
    tag: 'Vampire Violet',
    category: 'dark',
    swatches: ['#bd93f9', '#ff79c6', '#191a24'],
    previewGradient: 'linear-gradient(135deg, #191a24 0%, #3b2d52 55%, #6d2858 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 22%, rgba(189, 147, 249, 0.24), transparent 48%), radial-gradient(circle at 82% 80%, rgba(255, 121, 198, 0.20), transparent 50%), #191a24',
      palette: {
        primaryAccent: '#bd93f9',
        secondaryAccent: '#ff79c6',
        accentGlow: 'rgba(189, 147, 249, 0.42)',
        surfaceBase: '#191a24',
        sidebarBg: 'rgba(28, 30, 42, 0.90)',
        modalBg: 'rgba(32, 34, 48, 0.96)',
        scrimOverlay: 'rgba(18, 19, 28, 0.46)',
        userBubbleBg: 'rgba(189, 147, 249, 0.18)',
        aiBubbleBg: 'rgba(40, 42, 54, 0.84)',
        composerBg: 'rgba(34, 36, 48, 0.90)',
        codeBlockBg: 'rgba(20, 21, 30, 0.95)',
        borderSubtle: 'rgba(189, 147, 249, 0.18)',
        borderStrong: 'rgba(255, 121, 198, 0.50)',
        textPrimary: '#f8f8f2',
        textSecondary: '#e2e2f0',
        textMuted: '#98a0c2'
      },
      bubbles: {
        themeId: 'abyss-arcane',
        ornamentsEnabled: true,
        ornament: 'abyss-arcane',
        user: { style: 'tinted-glass', radius: 14, asymmetricTail: false, glowIntensity: 0.34 },
        ai: { style: 'solid-clean', radius: 14, asymmetricTail: false, glowIntensity: 0.20 }
      },
      composer: { layout: 'floating-card', focusEffect: 'rotating-gradient', textColor: '#f8f8f2', caretColor: '#ff79c6' },
      particles: { preset: 'starlight', autoTint: true, count: 34, speed: 0.75 }
    }
  },
  {
    id: 'peach-cloud',
    name: 'Peach Cloud',
    tag: 'Warm Apricot',
    category: 'light',
    swatches: ['#f97316', '#f43f5e', '#fff7ed'],
    previewGradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 55%, #fecdd3 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 20% 20%, rgba(249, 115, 22, 0.14), transparent 48%), radial-gradient(circle at 82% 80%, rgba(244, 63, 94, 0.12), transparent 50%), #fff7ed',
      palette: {
        primaryAccent: '#ea580c',
        secondaryAccent: '#e11d48',
        accentGlow: 'rgba(234, 88, 12, 0.25)',
        surfaceBase: '#fff7ed',
        sidebarBg: 'rgba(255, 243, 230, 0.92)',
        modalBg: 'rgba(255, 250, 245, 0.97)',
        scrimOverlay: 'rgba(255, 247, 237, 0.35)',
        userBubbleBg: 'rgba(234, 88, 12, 0.12)',
        aiBubbleBg: 'rgba(255, 255, 255, 0.92)',
        composerBg: 'rgba(255, 255, 255, 0.95)',
        codeBlockBg: 'rgba(254, 242, 232, 0.96)',
        borderSubtle: 'rgba(67, 20, 7, 0.12)',
        borderStrong: 'rgba(234, 88, 12, 0.42)',
        textPrimary: '#431407',
        textSecondary: '#7c2d12',
        textMuted: '#9a3412'
      },
      bubbles: {
        themeId: 'cat-ears',
        ornamentsEnabled: true,
        ornament: 'cat-ears',
        frostMode: 'static',
        user: { style: 'tinted-glass', radius: 20, glowIntensity: 0.14 },
        ai: { style: 'solid-clean', radius: 18, glowIntensity: 0.10 }
      },
      composer: { layout: 'floating-pill', focusEffect: 'crisp-ring', textColor: '#431407', placeholderColor: '#9a3412', caretColor: '#ea580c' },
      particles: { preset: 'sakura', autoTint: true, count: 24, speed: 0.7 }
    }
  },
  {
    id: 'lavender-milk',
    name: 'Lavender Milk',
    tag: 'Soft Lilac Light',
    category: 'light',
    swatches: ['#8b5cf6', '#ec4899', '#f5f3ff'],
    previewGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 55%, #fce7f3 100%)',
    patch: {
      ambientBackdrop:
        'radial-gradient(circle at 18% 20%, rgba(139, 92, 246, 0.14), transparent 48%), radial-gradient(circle at 82% 80%, rgba(236, 72, 153, 0.12), transparent 50%), #f5f3ff',
      palette: {
        primaryAccent: '#7c3aed',
        secondaryAccent: '#db2777',
        accentGlow: 'rgba(124, 58, 237, 0.25)',
        surfaceBase: '#f5f3ff',
        sidebarBg: 'rgba(243, 238, 255, 0.92)',
        modalBg: 'rgba(250, 248, 255, 0.97)',
        scrimOverlay: 'rgba(245, 243, 255, 0.35)',
        userBubbleBg: 'rgba(124, 58, 237, 0.12)',
        aiBubbleBg: 'rgba(255, 255, 255, 0.92)',
        composerBg: 'rgba(255, 255, 255, 0.95)',
        codeBlockBg: 'rgba(237, 233, 254, 0.96)',
        borderSubtle: 'rgba(46, 16, 101, 0.12)',
        borderStrong: 'rgba(124, 58, 237, 0.42)',
        textPrimary: '#2e1065',
        textSecondary: '#4c1d95',
        textMuted: '#6d28d9'
      },
      bubbles: {
        themeId: 'angel-halo',
        ornamentsEnabled: true,
        ornament: 'angel-halo',
        frostMode: 'static',
        user: { style: 'tinted-glass', radius: 20, glowIntensity: 0.14 },
        ai: { style: 'solid-clean', radius: 18, glowIntensity: 0.10 }
      },
      composer: { layout: 'floating-card', focusEffect: 'crisp-ring', textColor: '#2e1065', placeholderColor: '#6d28d9', caretColor: '#7c3aed' },
      particles: { preset: 'off', count: 0 }
    }
  }
];

export const BUBBLE_THEME_PRESETS = [
  {
    id: 'starsea-sword',
    name: 'Starsea Sword',
    tag: 'Bintang & Pedang',
    badge: '✦',
    previewStyle: 'background:rgba(14,25,48,0.82);border:1.5px solid #38bdf8;box-shadow:0 0 10px rgba(56,189,248,0.45);border-radius:12px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'starsea-sword',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.40 },
      ai: { style: 'neon-edge-glow', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.35 }
    }
  },
  {
    id: 'frost-kitsune',
    name: 'Frost Kitsune',
    tag: 'Salju & Prisma',
    badge: '❄',
    previewStyle: 'background:rgba(30,27,75,0.82);border:1.5px solid #a78bfa;box-shadow:0 0 10px rgba(167,139,250,0.45);border-radius:14px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'frost-kitsune',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'gradient-mesh', radius: 18, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.38 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.30 }
    }
  },
  {
    id: 'sakura-shrine',
    name: 'Sakura Shrine',
    tag: 'Kelopak Sakura',
    badge: '🌸',
    previewStyle: 'background:rgba(46,20,48,0.78);border:1.5px solid #f472b6;box-shadow:0 0 10px rgba(244,114,182,0.4);border-radius:16px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'sakura-petal',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'gradient-mesh', radius: 20, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.32 },
      ai: { style: 'tinted-glass', radius: 18, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.25 }
    }
  },
  {
    id: 'crimson-torii',
    name: 'Crimson Shrine',
    tag: 'Torii & Kipas Emas',
    badge: '⛩',
    previewStyle: 'background:rgba(44,12,22,0.84);border:1.5px solid #f43f5e;box-shadow:0 0 10px rgba(244,63,94,0.42);border-radius:12px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'crimson-torii',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 14, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.40 },
      ai: { style: 'tinted-glass', radius: 14, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.30 }
    }
  },
  {
    id: 'cyber-hud',
    name: 'Cyber Mecha HUD',
    tag: 'Bracket Tech Neon',
    badge: '◩',
    previewStyle: 'background:rgba(13,10,28,0.86);border:1.5px solid #00f5d4;box-shadow:0 0 10px rgba(255,42,133,0.45);border-radius:4px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'cyber-hud',
      frostMode: 'static',
      density: 'comfortable',
      user: { style: 'neon-edge-glow', radius: 4, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.65 },
      ai: { style: 'neon-edge-glow', radius: 4, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.48 }
    }
  },
  {
    id: 'synth-retro',
    name: 'Synthwave Grid',
    tag: 'Sunset 80s Neon',
    badge: '◈',
    previewStyle: 'background:linear-gradient(135deg,rgba(44,16,66,0.88),rgba(124,45,18,0.7));border:1.5px solid #f97316;border-radius:8px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'synth-retro',
      frostMode: 'static',
      density: 'comfortable',
      user: { style: 'gradient-mesh', radius: 10, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.45 },
      ai: { style: 'tinted-glass', radius: 10, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.35 }
    }
  },
  {
    id: 'royal-celestial',
    name: 'Celestial Gold',
    tag: 'Bingkai Emas',
    badge: '❖',
    previewStyle: 'background:rgba(24,18,12,0.84);border:1.5px solid #fbbf24;outline:1px solid rgba(251,191,36,0.45);outline-offset:2px;border-radius:10px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'royal-celestial',
      frostMode: 'static',
      density: 'spacious',
      user: { style: 'ornate-double-frame', radius: 12, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.38 },
      ai: { style: 'ornate-double-frame', radius: 12, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.34 }
    }
  },
  {
    id: 'abyss-arcane',
    name: 'Abyssal Eclipse',
    tag: 'Bulan Sabit & Rune',
    badge: '☾',
    previewStyle: 'background:rgba(24,12,42,0.85);border:1.5px solid #a855f7;box-shadow:0 0 10px rgba(168,85,247,0.5);border-radius:12px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'abyss-arcane',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'gradient-mesh', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.45 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.35 }
    }
  },
  {
    id: 'jade-sanctuary',
    name: 'Jade Sanctuary',
    tag: 'Ornamen Daun Giok',
    badge: '🍃',
    previewStyle: 'background:rgba(9,32,24,0.84);border:1.5px solid #34d399;box-shadow:0 0 10px rgba(52,211,153,0.4);border-radius:14px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'jade-lotus',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 18, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.32 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.28 }
    }
  },
  {
    id: 'pixel-rpg',
    name: 'Retro RPG Box',
    tag: 'Dialog Game Klasik',
    badge: '▣',
    previewStyle: 'background:#0f172a;border:2px solid #f8fafc;box-shadow:0 3px 0 rgba(0,0,0,0.6);border-radius:3px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'pixel-rpg',
      frostMode: 'off',
      density: 'comfortable',
      user: { style: 'solid-clean', radius: 4, asymmetricTail: false, borderWidth: 2, glowIntensity: 0.15 },
      ai: { style: 'solid-clean', radius: 4, asymmetricTail: false, borderWidth: 2, glowIntensity: 0.15 }
    }
  },
  {
    id: 'clean-glass',
    name: 'Clean Glass',
    tag: 'Polos Tanpa Ornamen',
    badge: '○',
    previewStyle: 'background:rgba(56,189,248,0.16);border:1px solid rgba(148,163,184,0.4);border-radius:14px;',
    patch: {
      ornamentsEnabled: false,
      ornament: 'none',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 18, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.2 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.15 }
    }
  },
  {
    id: 'terminal-ide',
    name: 'Terminal IDE',
    tag: 'Tegas Ala Editor',
    badge: '>_',
    previewStyle: 'background:#070b14;border:1px solid rgba(148,163,184,0.28);border-left:3px solid #38bdf8;border-radius:4px;',
    patch: {
      ornamentsEnabled: false,
      ornament: 'none',
      frostMode: 'off',
      density: 'compact',
      user: { style: 'terminal-ide', radius: 6, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.15 },
      ai: { style: 'terminal-ide', radius: 6, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.15 }
    }
  },
  {
    id: 'ocean-coral',
    name: 'Ocean Coral',
    tag: 'Ombak & Mutiara',
    badge: '🌊',
    previewStyle: 'background:rgba(6,32,56,0.84);border:1.5px solid #0ea5e9;box-shadow:0 0 10px rgba(14,165,233,0.42);border-radius:14px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'ocean-coral',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 16, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.36 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.28 }
    }
  },
  {
    id: 'lightning-volt',
    name: 'Thunder Volt',
    tag: 'Petir Neon Kuning',
    badge: '⚡',
    previewStyle: 'background:rgba(20,24,38,0.86);border:1.5px solid #facc15;box-shadow:0 0 10px rgba(250,204,21,0.48);border-radius:8px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'lightning-volt',
      frostMode: 'static',
      density: 'comfortable',
      user: { style: 'neon-edge-glow', radius: 8, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.56 },
      ai: { style: 'neon-edge-glow', radius: 8, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.40 }
    }
  },
  {
    id: 'phoenix-ember',
    name: 'Phoenix Ember',
    tag: 'Sayap Api & Bara',
    badge: '🔥',
    previewStyle: 'background:rgba(38,14,8,0.86);border:1.5px solid #fb923c;box-shadow:0 0 10px rgba(249,115,22,0.46);border-radius:12px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'phoenix-ember',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'gradient-mesh', radius: 14, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.44 },
      ai: { style: 'tinted-glass', radius: 14, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.34 }
    }
  },
  {
    id: 'mecha-blueprint',
    name: 'Mecha Blueprint',
    tag: 'Crosshair CAD Tech',
    badge: '⌖',
    previewStyle: 'background:rgba(8,22,42,0.86);border:1.5px dashed #38bdf8;border-radius:3px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'mecha-blueprint',
      frostMode: 'static',
      density: 'compact',
      user: { style: 'minimal-outline', radius: 3, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.25 },
      ai: { style: 'tinted-glass', radius: 3, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.20 }
    }
  },
  {
    id: 'cat-ears',
    name: 'Neko Kawaii',
    tag: 'Telinga Kucing & Paw',
    badge: '🐾',
    previewStyle: 'background:rgba(46,18,40,0.82);border:1.5px solid #f472b6;border-radius:18px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'cat-ears',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 22, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.30 },
      ai: { style: 'tinted-glass', radius: 20, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.24 }
    }
  },
  {
    id: 'angel-halo',
    name: 'Seraph Wing',
    tag: 'Halo Emas & Sayap',
    badge: '🪽',
    previewStyle: 'background:rgba(34,28,48,0.82);border:1.5px solid #fef08a;box-shadow:0 0 10px rgba(254,240,138,0.38);border-radius:16px;',
    patch: {
      ornamentsEnabled: true,
      ornament: 'angel-halo',
      frostMode: 'backdrop',
      density: 'spacious',
      user: { style: 'gradient-mesh', radius: 18, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.34 },
      ai: { style: 'tinted-glass', radius: 16, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.26 }
    }
  },
  {
    id: 'soft-pill',
    name: 'Soft Pill',
    tag: 'Bulat + Chat Tail',
    badge: '💬',
    previewStyle: 'background:rgba(56,189,248,0.20);border:1px solid rgba(56,189,248,0.5);border-radius:18px 18px 4px 18px;',
    patch: {
      ornamentsEnabled: false,
      ornament: 'none',
      frostMode: 'backdrop',
      density: 'comfortable',
      user: { style: 'tinted-glass', radius: 26, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.24 },
      ai: { style: 'tinted-glass', radius: 24, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.18 }
    }
  },
  {
    id: 'solid-matte',
    name: 'Solid Matte',
    tag: 'Kontras Tinggi Polos',
    badge: '■',
    previewStyle: 'background:#0f172a;border:1px solid rgba(148,163,184,0.32);border-radius:12px;',
    patch: {
      ornamentsEnabled: false,
      ornament: 'none',
      frostMode: 'off',
      density: 'comfortable',
      user: { style: 'solid-clean', radius: 14, asymmetricTail: true, borderWidth: 1, glowIntensity: 0.10 },
      ai: { style: 'solid-clean', radius: 14, asymmetricTail: false, borderWidth: 1, glowIntensity: 0.10 }
    }
  }
];

/* ==========================================================================
   INDEXEDDB PERSISTENT MEDIA STORAGE (WALLPAPER SURVIVES REFRESH)
   ========================================================================== */
const MEDIA_DB_NAME = 'ultimate_theme_media_db_v1';
const MEDIA_STORE = 'blobs';

function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return resolve(null);
    const req = indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(MEDIA_STORE)) {
        req.result.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveMediaBlob(key, blob) {
  try {
    const db = await openMediaDB();
    if (!db) return;
    await new Promise((res, rej) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put(blob, key);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch {}
}

async function loadMediaBlob(key) {
  try {
    const db = await openMediaDB();
    if (!db) return null;
    return await new Promise((res) => {
      const tx = db.transaction(MEDIA_STORE, 'readonly');
      const req = tx.objectStore(MEDIA_STORE).get(key);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}

async function deleteMediaBlob(key) {
  try {
    const db = await openMediaDB();
    if (!db) return;
    await new Promise((res) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).delete(key);
      tx.oncomplete = res;
      tx.onerror = res;
    });
  } catch {}
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function deepMerge(target, source) {
  const out = { ...target };
  for (const key of Object.keys(source || {})) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      out[key] = deepMerge(out[key] || {}, val);
    } else if (val !== undefined) {
      out[key] = val;
    }
  }
  return out;
}

export class ThemeEngine {
  constructor(options = {}) {
    this.storageKey = options.storageKey || 'ultimate_theme_engine_v2';
    this.userPresetsKey = options.userPresetsKey || 'ultimate_theme_user_presets_v2';
    this.selectors = { ...UI_SELECTORS, ...(options.selectors || {}) };

    this.state = this._loadSavedState();
    this.userPresets = this._loadUserPresets();
    this.undoStack = [];
    this.listeners = new Set();

    this.activeObjectUrls = new Set();
    this.lastExtractedHarmonies = null;
    this.lastDominantSwatches = [];
    this.ambientSyncController = null;
    this._rafScheduled = false;

    this.wallpaperLayer = null;
    this.wallpaperMediaEl = null;
    this.scrimLayer = null;
    this.particleCanvas = null;

    this.particles = null;
    this.sfx = new SoundEngine();
    this.ambientAudio = new AmbientSoundscape();

    this._initLayers();
    this._bindEcoBatterySaver();
    this._bindShortcutsAndParallax();
    this._initCodeCopyObserver();
    this._restoreSavedWallpaperFromIDB();
    this.scheduleRender();
  }

  _bindShortcutsAndParallax() {
    this._onGlobalKeyDown = (e) => {
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        this.update({ sidebarHidden: !this.state.sidebarHidden }, { recordUndo: false });
      } else if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        this.update({ zenMode: !this.state.zenMode }, { recordUndo: false });
      }
    };
    this._onParallaxMove = (e) => {
      if (!this.state.enabled || !this.state.media.parallax) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -18;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -18;
      document.documentElement.style.setProperty('--theme-media-parallax-x', `${nx.toFixed(1)}px`);
      document.documentElement.style.setProperty('--theme-media-parallax-y', `${ny.toFixed(1)}px`);
    };
    window.addEventListener('keydown', this._onGlobalKeyDown);
    window.addEventListener('mousemove', this._onParallaxMove, { passive: true });
  }

  _initCodeCopyObserver() {
    const enhanceCodeBlocks = () => {
      document.querySelectorAll('.theme-bubble pre').forEach((pre) => {
        if (pre.dataset.copyBound === 'true') return;
        pre.dataset.copyBound = 'true';
        let header = pre.querySelector('.theme-code-header');
        if (!header) {
          header = document.createElement('div');
          header.className = 'theme-code-header';
          const codeLabel = document.createElement('span');
          codeLabel.textContent = 'code';
          header.appendChild(codeLabel);
          pre.prepend(header);
        }
        if (!header.querySelector('.theme-copy-code-btn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'theme-copy-code-btn';
          btn.textContent = 'Copy';
          btn.addEventListener('click', async () => {
            const codeText = pre.querySelector('code')?.textContent || pre.textContent;
            try {
              await navigator.clipboard.writeText(codeText);
              btn.textContent = 'Copied!';
              setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
            } catch {
              btn.textContent = 'Failed';
            }
          });
          header.appendChild(btn);
        }
      });
    };
    enhanceCodeBlocks();
    let codeTimer = null;
    this._codeObserver = new MutationObserver(() => {
      if (codeTimer) return;
      codeTimer = window.setTimeout(() => {
        codeTimer = null;
        enhanceCodeBlocks();
      }, 450);
    });
    this._codeObserver.observe(document.body, { childList: true, subtree: true });
  }

  async _restoreSavedWallpaperFromIDB() {
    if (!this.state.enabled) return;
    const blob = await loadMediaBlob('wallpaper');
    if (blob && blob.size > 0) {
      try {
        await this.loadWallpaperFile(blob, { persistToIDB: false, silent: true });
        return;
      } catch {}
    }
    const activeBuiltIn = BUILT_IN_PRESETS.find((p) => p.id === this.state.presetId);
    if (activeBuiltIn && activeBuiltIn.bundledVideo) {
      this.loadBundledVideo(activeBuiltIn.bundledVideo);
    }
  }

  loadBundledVideo(relPath) {
    if (!relPath || !this.wallpaperLayer) return;
    if (this.ambientSyncController) {
      this.ambientSyncController.stop();
      this.ambientSyncController = null;
    }
    if (this.wallpaperMediaEl) {
      if (this.wallpaperMediaEl.tagName === 'VIDEO') this.wallpaperMediaEl.pause();
      this.wallpaperMediaEl.remove();
      this.wallpaperMediaEl = null;
    }
    let resolvedUrl = relPath;
    try { resolvedUrl = new URL(relPath, import.meta.url).href; } catch {}
    const shouldPlay = Boolean(this.state.enabled && this.state.media.enabled && !document.hidden);
    const video = document.createElement('video');
    video.className = 'theme-wallpaper-media';
    video.src = resolvedUrl;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = shouldPlay;
    video.preload = shouldPlay ? 'auto' : 'none';
    this.wallpaperLayer.appendChild(video);
    this.wallpaperMediaEl = video;
    if (shouldPlay) video.play().catch(() => {});
    this.state.media.enabled = true;
    this.state.media.type = 'video';
    this.state.media.url = resolvedUrl;
  }

  _getDaemonStateEndpoint() {
    try {
      const u = new URL('./state', import.meta.url);
      if (u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')) {
        return u.href;
      }
    } catch {}
    return null;
  }

  _loadSavedState() {
    try {
      const diskState = window.__AG_ULTIMATE_SAVED_STATE__;
      if (diskState && typeof diskState === 'object') {
        const parsed = deepClone(diskState);
        if (parsed.media && typeof parsed.media.url === 'string' && parsed.media.url.startsWith('blob:')) {
          parsed.media.url = '';
          parsed.media.type = 'none';
        }
        return deepMerge(DEFAULT_THEME_CONFIG, parsed);
      }
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return deepClone(DEFAULT_THEME_CONFIG);
      const parsed = JSON.parse(raw);
      if (parsed.media && typeof parsed.media.url === 'string' && parsed.media.url.startsWith('blob:')) {
        parsed.media.url = '';
        parsed.media.type = 'none';
      }
      const merged = deepMerge(DEFAULT_THEME_CONFIG, parsed);
      // Migrate existing localStorage state to daemon disk state once
      const endpoint = this._getDaemonStateEndpoint();
      if (endpoint) {
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(merged),
          keepalive: true
        }).catch(() => {});
      }
      return merged;
    } catch {
      return deepClone(DEFAULT_THEME_CONFIG);
    }
  }

  _persistState(immediate = false) {
    const flush = () => {
      this._persistTimer = null;
      try {
        const toSave = deepClone(this.state);
        if (toSave.media.url.startsWith('blob:')) {
          toSave.media.url = '';
          toSave.media.type = 'none';
        }
        const json = JSON.stringify(toSave);
        window.__AG_ULTIMATE_SAVED_STATE__ = toSave;
        localStorage.setItem(this.storageKey, json);
        const endpoint = this._getDaemonStateEndpoint();
        if (endpoint) {
          fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: json,
            keepalive: true
          }).catch(() => {});
        }
      } catch {}
    };
    if (immediate) {
      if (this._persistTimer) { clearTimeout(this._persistTimer); this._persistTimer = null; }
      flush();
      return;
    }
    if (this._persistTimer) clearTimeout(this._persistTimer);
    this._persistTimer = setTimeout(flush, 250);
  }

  _loadUserPresets() {
    try {
      const raw = localStorage.getItem(this.userPresetsKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _persistUserPresets() {
    try {
      localStorage.setItem(this.userPresetsKey, JSON.stringify(this.userPresets));
    } catch {}
  }

  _initLayers() {
    this.wallpaperLayer = document.querySelector('.theme-wallpaper-layer');
    if (!this.wallpaperLayer) {
      this.wallpaperLayer = document.createElement('div');
      this.wallpaperLayer.className = 'theme-wallpaper-layer';
      document.body.prepend(this.wallpaperLayer);
    }

    this.scrimLayer = document.querySelector('.theme-scrim-layer');
    if (!this.scrimLayer) {
      this.scrimLayer = document.createElement('div');
      this.scrimLayer.className = 'theme-scrim-layer';
      this.wallpaperLayer.after(this.scrimLayer);
    }

    this.particleCanvas = document.querySelector('.theme-particle-canvas');
    if (!this.particleCanvas) {
      this.particleCanvas = document.createElement('canvas');
      this.particleCanvas.className = 'theme-particle-canvas';
      this.scrimLayer.after(this.particleCanvas);
    }

    this.particles = new ParticleEngine(this.particleCanvas);
  }

  _bindEcoBatterySaver() {
    const syncVideoPlayback = () => {
      if (this.wallpaperMediaEl && this.wallpaperMediaEl.tagName === 'VIDEO') {
        const shouldPlay = !document.hidden && document.hasFocus() && this.state.enabled && this.state.media.enabled;
        if (shouldPlay) this.wallpaperMediaEl.play().catch(() => {});
        else this.wallpaperMediaEl.pause();
      }
    };
    this._onVisibilityChange = syncVideoPlayback;
    this._onWindowBlur = () => {
      if (this.wallpaperMediaEl && this.wallpaperMediaEl.tagName === 'VIDEO') this.wallpaperMediaEl.pause();
    };
    this._onWindowFocus = syncVideoPlayback;
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    window.addEventListener('blur', this._onWindowBlur);
    window.addEventListener('focus', this._onWindowFocus);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    for (const fn of this.listeners) {
      try { fn(this.state); } catch (err) { console.error('[ThemeEngine]', err); }
    }
  }

  _pushUndo() {
    this.undoStack.push(deepClone(this.state));
    if (this.undoStack.length > 25) this.undoStack.shift();
  }

  getState() {
    return this.state;
  }

  update(patch, { recordUndo = true, playSfx = false } = {}) {
    if (recordUndo) this._pushUndo();
    this.state = deepMerge(this.state, patch);

    if (this.state.bubbles.linkStyles && patch.bubbles?.user) {
      this.state.bubbles.ai = { ...this.state.bubbles.ai, ...patch.bubbles.user };
    }

    if (playSfx) this.sfx.play('themeSwitch');
    this._persistState();
    this.scheduleRender();
    this._emit();
  }

  setEnabled(enabled) {
    const next = Boolean(enabled);
    this.update({ enabled: next }, { recordUndo: false, playSfx: next });
    this._persistState(true);
    if (next) {
      if (!this.wallpaperMediaEl) {
        this._restoreSavedWallpaperFromIDB();
      } else if (this.wallpaperMediaEl.tagName === 'VIDEO' && this.state.media.enabled && !document.hidden) {
        this.wallpaperMediaEl.play().catch(() => {});
      }
    } else if (this.wallpaperMediaEl && this.wallpaperMediaEl.tagName === 'VIDEO') {
      this.wallpaperMediaEl.pause();
    }
    try { window.__AG_ULTIMATE_TAG_DOM__?.(); } catch {}
    try { window.__AG_ULTIMATE_USAGE_API__?.refresh(); } catch {}
  }

  setWallpaperVisible(visible) {
    this.update({ media: { enabled: Boolean(visible) } }, { recordUndo: false });
    if (this.wallpaperMediaEl && this.wallpaperMediaEl.tagName === 'VIDEO') {
      if (visible && this.state.enabled && !document.hidden) this.wallpaperMediaEl.play().catch(() => {});
      else this.wallpaperMediaEl.pause();
    }
  }

  setFullWallpaper(enabled) {
    this.update({ media: { fullWallpaper: Boolean(enabled) } }, { recordUndo: false });
  }

  applyBubbleTheme(bubbleThemeId) {
    const preset = BUBBLE_THEME_PRESETS.find((b) => b.id === bubbleThemeId);
    if (!preset) return false;
    this.update(
      {
        bubbles: {
          themeId: preset.id,
          ...preset.patch
        }
      },
      { playSfx: true }
    );
    return true;
  }

  undo() {
    if (!this.undoStack.length) return false;
    this.state = this.undoStack.pop();
    this._persistState();
    this.scheduleRender();
    this._emit();
    return true;
  }

  resetDefault() {
    this._pushUndo();
    this.clearMedia();
    this.state = deepClone(DEFAULT_THEME_CONFIG);
    this._persistState();
    this.sfx.play('themeSwitch');
    this.scheduleRender();
    this._emit();
  }

  scheduleRender() {
    if (this._rafScheduled) return;
    this._rafScheduled = true;
    window.requestAnimationFrame(() => {
      this._rafScheduled = false;
      this._flushToDOM();
    });
  }

  _flushToDOM() {
    const s = this.state;
    const root = document.documentElement;
    const style = root.style;

    root.setAttribute('data-theme-engine', s.enabled ? 'active' : 'off');
    root.setAttribute('data-opening-anim', String(Boolean(s.openingAnimation)));
    root.setAttribute('data-opening-effect', s.openingEffect || 'blur-fade');
    root.setAttribute('data-zen-mode', String(Boolean(s.zenMode)));
    root.setAttribute('data-sidebar-hidden', String(Boolean(s.sidebarHidden)));
    root.setAttribute('data-welcome-enabled', String(Boolean(s.welcomeEnabled)));
    root.setAttribute('data-typing-style', s.typingIndicatorStyle || 'starlight-pulse');
    root.setAttribute('data-composer-ornaments', String(Boolean(s.composer.syncOrnaments)));
    root.setAttribute('data-wallpaper-visible', String(Boolean(s.media.enabled)));
    root.setAttribute('data-full-wallpaper', String(Boolean(s.media.fullWallpaper)));
    root.setAttribute('data-bubble-ornaments', String(Boolean(s.bubbles.ornamentsEnabled)));
    root.setAttribute('data-bubble-ornament', s.bubbles.ornament || 'none');
    root.setAttribute('data-frost-mode', s.bubbles.frostMode);
    root.setAttribute('data-user-bubble-style', s.bubbles.user.style);
    root.setAttribute('data-ai-bubble-style', s.bubbles.ai.style);
    root.setAttribute('data-user-tail', String(Boolean(s.bubbles.user.asymmetricTail)));
    root.setAttribute('data-ai-tail', String(Boolean(s.bubbles.ai.asymmetricTail)));
    root.setAttribute('data-avatar-ring', String(Boolean(s.bubbles.avatar.neonRing)));
    root.setAttribute('data-show-user-avatar', String(Boolean(s.bubbles.avatar.showUser)));
    root.setAttribute('data-show-ai-avatar', String(Boolean(s.bubbles.avatar.showAi)));
    root.setAttribute('data-composer-layout', s.composer.layout);
    root.setAttribute('data-composer-focus', s.composer.focusEffect);
    root.setAttribute('data-pill-style', s.composer.pillStyle);
    root.setAttribute('data-send-gradient', String(Boolean(s.composer.sendButtonGradient)));

    const p = s.palette;
    style.setProperty('--theme-ambient-backdrop', s.ambientBackdrop || DEFAULT_THEME_CONFIG.ambientBackdrop);
    style.setProperty('--theme-primary-accent', p.primaryAccent);
    style.setProperty('--theme-secondary-accent', p.secondaryAccent);
    style.setProperty('--theme-accent-glow', p.accentGlow);
    style.setProperty('--theme-surface-base', p.surfaceBase);
    style.setProperty('--theme-sidebar-bg', p.sidebarBg);
    style.setProperty('--theme-modal-bg', p.modalBg);
    style.setProperty('--theme-scrim-overlay', p.scrimOverlay);
    style.setProperty('--theme-user-bubble-bg', p.userBubbleBg);
    style.setProperty('--theme-ai-bubble-bg', p.aiBubbleBg);
    style.setProperty('--theme-composer-bg', p.composerBg);
    style.setProperty('--theme-code-block-bg', p.codeBlockBg);
    style.setProperty('--theme-border-subtle', p.borderSubtle);
    style.setProperty('--theme-border-strong', p.borderStrong);
    style.setProperty('--theme-text-primary', p.textPrimary);
    style.setProperty('--theme-text-secondary', p.textSecondary);
    style.setProperty('--theme-text-muted', p.textMuted);

    style.setProperty('--theme-media-blur', `${s.media.blurPx}px`);
    style.setProperty('--theme-media-brightness', String(s.media.brightness));
    const needsBlur = Number(s.media.blurPx) > 0.1;
    const needsBright = Math.abs(Number(s.media.brightness ?? 1) - 1) > 0.02 && s.media.type !== 'video';
    style.setProperty(
      '--theme-media-filter',
      needsBlur || needsBright
        ? `${needsBlur ? `blur(${s.media.blurPx}px) ` : ''}${needsBright ? `brightness(${s.media.brightness})` : ''}`.trim()
        : 'none'
    );
    style.setProperty('--theme-media-fit', s.media.fit);
    style.setProperty('--theme-sidebar-opacity', String(s.media.sidebarOpacity ?? 0.22));
    style.setProperty('--theme-sidebar-blur', `${s.media.sidebarBlur ?? 2}px`);
    style.setProperty('--theme-panel-opacity', String(s.panelOpacity ?? 0.85));
    style.setProperty('--theme-fullwall-scrim', String(s.media.fullwallScrim ?? 0.08));
    style.setProperty('--theme-media-pos-x', `${s.media.focalX ?? 50}%`);
    style.setProperty('--theme-media-pos-y', `${s.media.focalY ?? 50}%`);
    style.setProperty('--theme-media-zoom', String(s.media.zoom ?? 1.02));
    if (!s.media.parallax) {
      style.setProperty('--theme-media-parallax-x', '0px');
      style.setProperty('--theme-media-parallax-y', '0px');
    }

    const densityMap = {
      compact: { py: '9px', px: '13px', gap: '9px' },
      comfortable: { py: '14px', px: '18px', gap: '14px' },
      spacious: { py: '19px', px: '24px', gap: '20px' }
    };
    const d = densityMap[s.bubbles.density] || densityMap.comfortable;
    style.setProperty('--theme-bubble-max-width', `${s.bubbles.maxWidth}px`);
    style.setProperty('--theme-bubble-pad-y', d.py);
    style.setProperty('--theme-bubble-pad-x', d.px);
    style.setProperty('--theme-bubble-gap', d.gap);

    style.setProperty('--theme-user-radius', `${s.bubbles.user.radius}px`);
    style.setProperty('--theme-user-border-width', `${s.bubbles.user.borderWidth}px`);
    style.setProperty('--theme-user-bg-opacity', String(s.bubbles.user.bgOpacity));
    style.setProperty('--theme-user-glow', String(s.bubbles.user.glowIntensity));

    style.setProperty('--theme-ai-radius', `${s.bubbles.ai.radius}px`);
    style.setProperty('--theme-ai-border-width', `${s.bubbles.ai.borderWidth}px`);
    style.setProperty('--theme-ai-bg-opacity', String(s.bubbles.ai.bgOpacity));
    style.setProperty('--theme-ai-glow', String(s.bubbles.ai.glowIntensity));

    style.setProperty('--theme-avatar-size', `${s.bubbles.avatar.size}px`);
    style.setProperty('--theme-avatar-radius', s.bubbles.avatar.shape === 'circle' ? '999px' : '10px');
    style.setProperty('--theme-user-avatar-image', s.bubbles.avatar.userUrl ? `url("${s.bubbles.avatar.userUrl}")` : 'none');
    style.setProperty('--theme-ai-avatar-image', s.bubbles.avatar.aiUrl ? `url("${s.bubbles.avatar.aiUrl}")` : 'none');

    document.querySelectorAll(this.selectors.userAvatars).forEach((el) => {
      el.setAttribute('data-has-custom', s.bubbles.avatar.userUrl ? 'true' : 'false');
    });
    document.querySelectorAll(this.selectors.aiAvatars).forEach((el) => {
      el.setAttribute('data-has-custom', s.bubbles.avatar.aiUrl ? 'true' : 'false');
    });

    const sendRadiusMap = { circle: '999px', rounded: '12px', square: '4px' };
    style.setProperty('--theme-composer-bg-opacity', String(s.composer.bgOpacity));
    style.setProperty('--theme-composer-idle-border-opacity', String(s.composer.idleBorderOpacity));
    style.setProperty('--theme-composer-text', s.composer.textColor);
    style.setProperty('--theme-composer-placeholder', s.composer.placeholderColor);
    style.setProperty('--theme-composer-caret', s.composer.caretColor);
    style.setProperty('--theme-send-radius', sendRadiusMap[s.composer.sendButtonShape] || '12px');

    style.setProperty('--theme-font-ui', s.typography.uiFont);
    style.setProperty('--theme-font-chat', s.typography.chatFont);
    style.setProperty('--theme-font-code', s.typography.codeFont);
    style.setProperty('--theme-font-scale', String(s.typography.fontScale));
    style.setProperty('--theme-line-height', String(s.typography.lineHeight));
    style.setProperty('--theme-code-ligatures', s.typography.codeLigatures ? 'contextual' : 'none');

    if (this.particles) {
      this.particles.setAccentColors(p.primaryAccent, p.secondaryAccent);
      const nextPCfg = s.enabled ? s.particles : { preset: 'off' };
      const pSig = `${nextPCfg.preset}|${nextPCfg.count}|${nextPCfg.speed}|${nextPCfg.size}|${nextPCfg.autoTint}|${nextPCfg.customColor}`;
      if (pSig !== this._lastParticleSig) {
        this._lastParticleSig = pSig;
        this.particles.updateConfig(nextPCfg);
      }
    }
    this.sfx.updateConfig(s.audio);
    if (this.ambientAudio) {
      this.ambientAudio.updateConfig({
        preset: s.enabled ? (s.audio.ambientPreset || 'off') : 'off',
        volume: s.audio.ambientVolume ?? 0.22
      });
    }
    const welcomeEl = document.querySelector('.theme-welcome-banner');
    if (welcomeEl && s.welcomeGreeting) {
      welcomeEl.textContent = s.welcomeGreeting;
    }
  }

  _trackObjectUrl(url) {
    this.activeObjectUrls.add(url);
    return url;
  }

  _revokeMediaObjectUrl(url) {
    if (url && this.activeObjectUrls.has(url)) {
      URL.revokeObjectURL(url);
      this.activeObjectUrls.delete(url);
    }
  }

  clearMedia() {
    if (this.ambientSyncController) {
      this.ambientSyncController.stop();
      this.ambientSyncController = null;
    }
    if (this.state.media.url) this._revokeMediaObjectUrl(this.state.media.url);
    if (this.wallpaperMediaEl) {
      if (this.wallpaperMediaEl.tagName === 'VIDEO') this.wallpaperMediaEl.pause();
      this.wallpaperMediaEl.remove();
      this.wallpaperMediaEl = null;
    }
    this.lastExtractedHarmonies = null;
    this.lastDominantSwatches = [];
    deleteMediaBlob('wallpaper');
    this.update({ media: { type: 'none', url: '', ambientVideoSync: false } }, { recordUndo: false });
  }

  async loadWallpaperFile(file, { persistToIDB = true, silent = false } = {}) {
    if (!file) return null;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) {
      throw new Error('Unsupported format. Please use PNG, JPG, WEBP, MP4, or WEBM.');
    }

    if (this.ambientSyncController) {
      this.ambientSyncController.stop();
      this.ambientSyncController = null;
    }
    if (this.state.media.url) this._revokeMediaObjectUrl(this.state.media.url);
    if (this.wallpaperMediaEl) {
      if (this.wallpaperMediaEl.tagName === 'VIDEO') this.wallpaperMediaEl.pause();
      this.wallpaperMediaEl.remove();
      this.wallpaperMediaEl = null;
    }

    const objectUrl = this._trackObjectUrl(URL.createObjectURL(file));
    let extraction = null;

    if (isImage) {
      const img = document.createElement('img');
      img.className = 'theme-wallpaper-media';
      img.alt = 'Theme Wallpaper';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to load wallpaper image.'));
        img.src = objectUrl;
      });
      this.wallpaperLayer.appendChild(img);
      this.wallpaperMediaEl = img;
      extraction = extractPaletteFromMedia(img);
    } else {
      const video = document.createElement('video');
      video.className = 'theme-wallpaper-media';
      video.src = objectUrl;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.autoplay = true;
      this.wallpaperLayer.appendChild(video);
      this.wallpaperMediaEl = video;
      video.play().catch(() => {});

      extraction = await extractPaletteFromVideoFile(objectUrl, 3);
      this._setupAmbientVideoSync(video);
    }

    this.lastExtractedHarmonies = extraction.harmonies;
    this.lastDominantSwatches = extraction.dominantSwatches;

    const mood = this.state.media.mood || extraction.recommendedMood;
    const chosenPalette = { ...extraction.harmonies[mood] };
    const meta = chosenPalette._meta;
    delete chosenPalette._meta;

    this.update({
      presetId: 'custom-media',
      media: {
        enabled: true,
        type: isVideo ? 'video' : 'image',
        url: objectUrl,
        mood,
        scrimOpacity: meta?.recommendedScrimOpacity ?? 0.58
      },
      palette: chosenPalette,
      composer: {
        textColor: chosenPalette.textPrimary,
        placeholderColor: chosenPalette.textMuted,
        caretColor: chosenPalette.primaryAccent
      }
    }, { playSfx: !silent, recordUndo: !silent });

    if (persistToIDB) {
      saveMediaBlob('wallpaper', file);
      const rawName = (file.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const label = rawName ? rawName.slice(0, 28) : (isVideo ? `Custom Live ${this.userPresets.length + 1}` : `Custom Photo ${this.userPresets.length + 1}`);
      const saved = this.saveUserPreset(label, {
        mediaKind: isVideo ? 'video' : 'image',
        mediaFile: file
      });
      if (saved) {
        this.state.presetId = saved.id;
        this._persistState(true);
        this._emit();
      }
    }

    return extraction;
  }

  applyExtractedMood(mood) {
    if (!this.lastExtractedHarmonies || !this.lastExtractedHarmonies[mood]) {
      this.update({ media: { mood } });
      return;
    }
    const chosenPalette = { ...this.lastExtractedHarmonies[mood] };
    const meta = chosenPalette._meta;
    delete chosenPalette._meta;

    this.update({
      media: {
        mood,
        scrimOpacity: meta?.recommendedScrimOpacity ?? this.state.media.scrimOpacity
      },
      palette: chosenPalette,
      composer: {
        textColor: chosenPalette.textPrimary,
        placeholderColor: chosenPalette.textMuted,
        caretColor: chosenPalette.primaryAccent
      }
    }, { playSfx: true });
  }

  _setupAmbientVideoSync(videoEl) {
    if (this.ambientSyncController) this.ambientSyncController.stop();
    this.ambientSyncController = createAmbientVideoSync(
      videoEl,
      () => this.state.media.mood,
      (nextPalette) => {
        const clean = { ...nextPalette };
        delete clean._meta;
        this.update({ palette: clean, composer: { caretColor: clean.primaryAccent } }, { recordUndo: false });
      },
      this.state.media.syncIntervalMs || 2500
    );
    if (this.state.media.ambientVideoSync) this.ambientSyncController.start();
  }

  setAmbientVideoSync(enabled) {
    this.update({ media: { ambientVideoSync: Boolean(enabled) } }, { recordUndo: false });
    if (this.ambientSyncController) {
      if (enabled) this.ambientSyncController.start();
      else this.ambientSyncController.stop();
    }
  }

  setScrimOpacity(opacity) {
    const isLight = this.state.media.mood === 'daylight-frost' || this.state.presetId === 'clean-daylight';
    const baseHex = isLight ? '#f8fafc' : '#050811';
    this.update({
      media: { scrimOpacity: opacity },
      palette: { scrimOverlay: rgbaString(baseHex, opacity) }
    }, { recordUndo: false });
  }

  loadAvatarFile(role, file) {
    if (!file || !file.type.startsWith('image/')) return '';
    const key = role === 'user' ? 'userUrl' : 'aiUrl';
    if (this.state.bubbles.avatar[key]) this._revokeMediaObjectUrl(this.state.bubbles.avatar[key]);
    const url = this._trackObjectUrl(URL.createObjectURL(file));
    this.update({ bubbles: { avatar: { [key]: url } } });
    return url;
  }

  async loadCustomFontFile(file, targetSlot = 'chatFont') {
    const familyName = file.name.replace(/\.(woff2?|ttf|otf)$/i, '').replace(/[^a-zA-Z0-9_-]/g, ' ').trim() || 'CustomThemeFont';
    const buffer = await file.arrayBuffer();
    const face = new FontFace(familyName, buffer);
    await face.load();
    document.fonts.add(face);
    const customFonts = Array.from(new Set([...this.state.typography.customFonts, familyName]));
    this.update({ typography: { [targetSlot]: `"${familyName}", sans-serif`, customFonts } });
    return familyName;
  }

  applyPreset(presetId) {
    const builtIn = BUILT_IN_PRESETS.find((p) => p.id === presetId);
    if (builtIn) {
      this._pushUndo();
      this.state = deepMerge(this.state, { presetId: builtIn.id, ...builtIn.patch });
      if (builtIn.bundledVideo) {
        deleteMediaBlob('wallpaper');
        this.loadBundledVideo(builtIn.bundledVideo);
      }
      this._persistState();
      this.sfx.play('themeSwitch');
      this.scheduleRender();
      this._emit();
      return true;
    }

    const custom = this.userPresets.find((p) => p.id === presetId);
    if (custom) {
      this._pushUndo();
      this.state = deepMerge(DEFAULT_THEME_CONFIG, { ...custom.config, presetId: custom.id });
      if (custom.mediaId) {
        loadMediaBlob(custom.mediaId).then((blob) => {
          if (blob && blob.size > 0) {
            saveMediaBlob('wallpaper', blob);
            this.loadWallpaperFile(blob, { persistToIDB: false, silent: true }).then(() => {
              this.state.presetId = custom.id;
              this._persistState(true);
              this._emit();
            }).catch(() => {});
          }
        }).catch(() => {});
      }
      this._persistState(true);
      this.sfx.play('themeSwitch');
      this.scheduleRender();
      this._emit();
      return true;
    }
    return false;
  }

  saveUserPreset(name, { mediaKind = '', mediaFile = null } = {}) {
    const cleanName = (name || '').trim() || `Custom Theme ${this.userPresets.length + 1}`;
    const id = `user-${Date.now()}`;
    const mediaId = mediaFile ? `user-media-${id}` : '';
    if (mediaFile && mediaId) {
      saveMediaBlob(mediaId, mediaFile);
    }
    const snapshot = deepClone(this.state);
    if (snapshot.media.url.startsWith('blob:')) {
      snapshot.media.url = '';
      snapshot.media.type = 'none';
    }
    const entry = {
      id,
      name: cleanName,
      tag: mediaKind === 'video' ? 'Custom Live' : (mediaKind === 'image' ? 'Custom Photo' : 'Custom'),
      category: 'custom',
      isCustom: true,
      mediaKind: mediaKind || '',
      mediaId,
      swatches: [snapshot.palette.primaryAccent, snapshot.palette.secondaryAccent, snapshot.palette.surfaceBase],
      previewGradient: `linear-gradient(135deg, ${snapshot.palette.surfaceBase}, ${snapshot.palette.primaryAccent})`,
      config: snapshot
    };
    this.userPresets.unshift(entry);
    this._persistUserPresets();
    this._emit();
    return entry;
  }

  deleteUserPreset(presetId) {
    const victim = this.userPresets.find((p) => p.id === presetId);
    if (victim?.mediaId) {
      deleteMediaBlob(victim.mediaId);
    }
    this.userPresets = this.userPresets.filter((p) => p.id !== presetId);
    this._persistUserPresets();
    this._emit();
  }

  exportJSON() {
    const payload = deepClone(this.state);
    if (payload.media.url.startsWith('blob:')) {
      payload.media.url = '';
      payload.media.type = 'none';
    }
    return JSON.stringify(payload, null, 2);
  }

  importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.palette) {
      throw new Error('Invalid ThemeConfig JSON format.');
    }
    this._pushUndo();
    this.state = deepMerge(DEFAULT_THEME_CONFIG, parsed);
    this._persistState();
    this.sfx.play('themeSwitch');
    this.scheduleRender();
    this._emit();
  }

  destroy() {
    if (this.ambientSyncController) this.ambientSyncController.stop();
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    if (this._onWindowBlur) window.removeEventListener('blur', this._onWindowBlur);
    if (this._onWindowFocus) window.removeEventListener('focus', this._onWindowFocus);
    for (const url of this.activeObjectUrls) URL.revokeObjectURL(url);
    this.activeObjectUrls.clear();
    window.removeEventListener('keydown', this._onGlobalKeyDown);
    window.removeEventListener('mousemove', this._onParallaxMove);
    if (this._codeObserver) this._codeObserver.disconnect();
    if (this.particles) this.particles.destroy();
    this.sfx.destroy();
    if (this.ambientAudio) this.ambientAudio.destroy();
  }
}
