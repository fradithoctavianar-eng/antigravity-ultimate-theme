# Antigravity Ultimate Custom Theme Mod

A zero-dependency, 100% offline visual theme engine for the **Antigravity** desktop app — with optional support for **Cursor**, **VS Code**, and **Windsurf**.

<!-- TODO: Replace with 1–2 screenshots or a short GIF showing your favorite themes & ornamental bubbles before publishing -->
<!-- ![Antigravity Ultimate Theme Mod Preview](./docs/preview.png) -->

## Features

- **20 Built-In Main Themes** across Fantasy, Cyber, Dark, and Light categories
- **20 Ornamental Chat Bubble Themes** with 4-corner inline SVG ornaments & optional Composer sync
- **Persistent Photo & Video Wallpapers** stored locally in IndexedDB with **OKLCH Auto-Palette Extraction**, Focal Point X/Y, Zoom, and Mouse Parallax
- **Transparent Glass Sidebar** with real-time opacity & blur controls
- **60fps Canvas 2D Particles** (Starlight, Sakura Petals, Fireflies, Matrix Sparks, Gentle Snow) with battery-saver pause when hidden
- **Procedural Web Audio SFX & Ambient Soundscapes** (Gentle Rain, Night Wind, Lo-Fi Warm Hum) — no external audio files needed
- **Trusted Types & CSP Safe** — built for modern Electron / VS Code workbenches

---

## Prerequisites

- **Node.js 18+** (`node -v` to verify)
- One of the supported desktop apps: **Antigravity** (default), **Cursor**, **VS Code**, or **Windsurf** (Windows, macOS, or Linux)

---

## Quick Install via Antigravity Chat (1 Prompt)

Copy and paste this prompt directly into **Antigravity**:

> Clone `https://github.com/fradithoctavianar-eng/antigravity-ultimate-theme`, read `README.md` and `SKILL.md`, and run `node install.mjs` to patch and install this custom theme directly into the Antigravity desktop app (do not open a localhost browser preview). If Antigravity is installed in a custom directory, locate it and pass `--path "<DETECTED_PATH>"`, then verify with `node install.mjs --status` and tell me when to restart Antigravity.

Once complete, **restart Antigravity**. A **Theme Mod** button will appear at the bottom-left (or press **`Alt + T`**) to pick themes and upload wallpapers.

*(No Rust/Cargo or build tools required — only Node.js 18+.)*

---

## Manual Install (Terminal / CMD)

Prefer running it yourself (or if your agent's terminal sandbox restricts writing to system app folders):

```bash
git clone https://github.com/fradithoctavianar-eng/antigravity-ultimate-theme.git
cd antigravity-ultimate-theme

# 1. Optional: preview what will be patched (no files modified)
node install.mjs --dry-run

# 2. Install into Antigravity
node install.mjs
```

After installation completes, **restart Antigravity**. A **Theme Mod** button will appear at the bottom-left (or press **`Alt + T`**) to pick themes and upload wallpapers.

### Antigravity App 2.0 (CDP Mode — No `workbench.html` Patch)

If you use the newer **Antigravity App** (or want zero file patching / no corrupt-install banner), use `--cdp` mode (also used automatically if `workbench.html` is not found):

```bash
# Start zero-dependency local asset server & CDP injector (port 47829)
node install.mjs --cdp

# Check CDP daemon, asset server, and DevToolsActivePort status
node install.mjs --cdp --status

# Stop CDP daemon and clean shortcut flags
node install.mjs --cdp --uninstall
```

### Multi-IDE & Custom Path Options

```bash
# Install to Cursor, VS Code, Windsurf, or all detected IDEs
node install.mjs --target cursor
node install.mjs --target vscode
node install.mjs --target windsurf
node install.mjs --target all

# Specify a custom installation folder or workbench.html directly
node install.mjs --path "C:\Users\YOUR_NAME\AppData\Local\Programs\Antigravity"

# Check current installation & backup status
node install.mjs --status
```

> **macOS / Linux permissions:** If your IDE is installed in `/Applications` or `/usr/share` and you get a permission error (`EACCES`), close the IDE completely and run `sudo node install.mjs`.

---

## Installing as an Antigravity Plugin / Agent Skill

This repository ships with both:
- `SKILL.md` (with standard YAML frontmatter for **Agensi.io** and Open Agent Skills)
- `plugin.json` + `skills/antigravity-ultimate-theme/SKILL.md` (native **Antigravity Plugin** format)

To install as a local Antigravity plugin, clone or copy this folder into:
- **Windows:** `%USERPROFILE%\.gemini\config\plugins\antigravity-ultimate-theme`
- **macOS / Linux:** `~/.gemini/config/plugins/antigravity-ultimate-theme`

---

## Keyboard Shortcuts

All shortcuts are chosen to avoid conflicting with built-in IDE shortcuts (`Ctrl+B` / `Alt+Z`):

| Shortcut | Action |
| :--- | :--- |
| `Alt + T` | Open / Close Theme Mod drawer |
| `Alt + Shift + Z` | Toggle Zen Mode (showcase wallpaper) |
| `Alt + Shift + B` | Toggle Hide Sidebar |
| `Esc` | Close Theme Mod drawer |

---

## Uninstall

**Via Antigravity Chat (1 Prompt):**

> Read `SKILL.md` in `antigravity-ultimate-theme`, run `node install.mjs --uninstall` to restore Antigravity's original files from backup, verify with `node install.mjs --status`, and tell me when to restart Antigravity.

**Via Terminal:**

Restore the original IDE files from the automatic `.ag-theme-bak` backup and remove all mod assets:

```bash
node install.mjs --uninstall
```

*(Include `--target <ide>` or `--path "<dir>"` if you used them during install.)* Then **restart the IDE**.

---

## Important Notes & Troubleshooting

- **App Auto-Updates:** Whenever Antigravity (or Cursor/VS Code/Windsurf) updates itself, the update overwrites `workbench.html`. Simply re-run `node install.mjs` and restart — your saved wallpapers and theme preferences in IndexedDB/`localStorage` are preserved.
- **"Installation appears to be corrupt" banner:** Modifying `workbench.html` changes the file checksum checked by VS Code-based Electron apps. This is expected and harmless; you can safely dismiss the notice, or revert cleanly at any time via `node install.mjs --uninstall`.
- **Browser Playground Preview:** You can also preview the themes locally without patching your IDE by opening `index.html` via any static server (e.g., `npx serve .`).

---

## Security & Privacy

- **100% Local & Offline:** Makes zero external HTTP/WebSocket requests, loads zero external CDNs, and collects zero telemetry.
- **Zero Dependencies:** Installer uses only Node.js built-in modules (`node:fs`, `node:path`, `node:os`, `node:url`).
- **Transparent & Reversible:** Supports `--dry-run` inspection before writing, preserves an untouched `.ag-theme-bak` backup, and removes cleanly with `--uninstall`.

## License

[MIT](./LICENSE)
