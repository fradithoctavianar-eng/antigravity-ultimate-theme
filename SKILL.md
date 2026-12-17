---
name: antigravity-ultimate-theme
description: >-
  Install, inspect, configure, or uninstall the Antigravity Ultimate Custom Theme Mod
  (20 main themes, 20 ornamental chat bubble themes, persistent photo/video wallpapers
  with OKLCH auto-palette extraction, 60fps Canvas particles, and procedural ambient
  soundscapes) for Antigravity, Cursor, VS Code, or Windsurf desktop applications.
  Use when the user asks to install, preview, troubleshoot, check status of, or remove
  this desktop theme mod.
---

# Antigravity Ultimate Custom Theme Mod

## Overview

This skill helps users install, verify, or cleanly uninstall the **Antigravity Ultimate Custom Theme Mod** on Electron / VS Code-based AI IDEs (**Antigravity**, **Cursor**, **VS Code**, and **Windsurf**).

- **100% local & offline**: Zero external network calls, zero third-party npm dependencies (Node.js 18+ stdlib only).
- **Two installation modes**: Patches `workbench.html` (with automatic `.ag-theme-bak` backup) for classic Electron IDEs, or runs a zero-patch **CDP Daemon** (`--cdp`, auto-enabled when no `workbench.html` is found) for **Antigravity App 2.0**.

## Important Rules for AI Agents

1. **Do NOT launch a localhost preview server** unless the user explicitly asks to preview `index.html` in a browser. The main purpose of this package is patching the desktop IDE UI directly.
2. **Respect sandbox & permission boundaries**: Modifying an IDE's installation folder (e.g. `%LOCALAPPDATA%\Programs\Antigravity` or `/Applications/Antigravity.app`) requires write access outside the project workspace.
   - Always run `--dry-run` first so the user can see the exact files to be touched.
   - If your terminal sandbox or security policy restricts writing to host application directories, **do not attempt to bypass it**. Instead, give the user the exact one-line terminal command below so they can run it directly in their own terminal.

## Installation Workflow

1. **Check prerequisites**: Confirm Node.js 18+ is available (`node -v`).
2. **Preview changes safely (dry run)**:
   ```bash
   node install.mjs --dry-run
   ```
   *(If invoked from an Agensi.io skill folder where the script is under `scripts/`, run `node scripts/install.mjs --dry-run`.)*
3. **Install into the target IDE**:
   - Antigravity (default — auto-switches to `--cdp` if `workbench.html` is absent):
     ```bash
     node install.mjs
     ```
   - Antigravity App 2.0 explicitly (CDP daemon mode, no `workbench.html` patch):
     ```bash
     node install.mjs --cdp
     ```
   - Other supported IDEs (`cursor`, `vscode`, `windsurf`, or `all`):
     ```bash
     node install.mjs --target cursor
     ```
   - Custom installation path (if auto-detection fails):
     ```bash
     node install.mjs --path "<DETECTED_IDE_PATH>"
     ```
     Common paths:
     - Windows: `%LOCALAPPDATA%\Programs\Antigravity`
     - macOS: `/Applications/Antigravity.app/Contents/Resources/app`
     - Linux: `/usr/share/antigravity/resources/app`
4. **Verify installation**:
   ```bash
   node install.mjs --status
   # Or for CDP mode:
   node install.mjs --cdp --status
   ```
5. **Instruct the user to restart the IDE**. After restarting:
   - Click the **Theme Mod** pill at the bottom-left or press **`Alt + T`** to open the Theme Mod drawer.
   - Use **`Alt + Shift + Z`** for Zen Mode and **`Alt + Shift + B`** to hide/show the sidebar.

## Uninstallation Workflow

1. Run the uninstaller (pass `--cdp`, `--target`, or `--path` if used during install):
   ```bash
   node install.mjs --uninstall
   # Or for CDP mode:
   node install.mjs --cdp --uninstall
   ```
2. Verify removal with `node install.mjs --status` (should report `NOT INSTALLED`).
3. Instruct the user to **restart the IDE** to return to the default appearance.

## Troubleshooting

- **Permission error (`EACCES` / `EPERM`)**: Close the IDE completely and re-run in an Administrator terminal (Windows) or with `sudo` (macOS/Linux).
- **Theme disappeared after an IDE update**: Desktop IDE auto-updates overwrite `workbench.html`. Re-run `node install.mjs` and restart; saved wallpapers and theme settings in IndexedDB/`localStorage` remain intact.
- **"Installation appears to be corrupt" notice**: Expected in VS Code-derived Electron apps whenever `workbench.html` is modified; users can dismiss it or restore the original file anytime via `node install.mjs --uninstall`.
