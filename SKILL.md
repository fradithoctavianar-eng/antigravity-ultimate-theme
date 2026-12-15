# SKILL: Install & Uninstall Antigravity Ultimate Custom Theme Mod

## CRITICAL RULE FOR AI AGENT
**DO NOT** start a `localhost` web server or open `index.html` in a browser preview.
The user wants to **patch the Antigravity desktop application UI directly** so the theme, wallpaper, transparent sidebar, and ornamental chat bubbles appear inside Antigravity itself.

## Installation Steps
1. Ensure you are inside the cloned `antigravity-ultimate-theme` directory.
2. Run the zero-dependency Node.js installer:
   ```bash
   node install.mjs
   ```
3. If `install.mjs` cannot auto-detect the Antigravity installation directory:
   - Locate the Antigravity installation folder on the user's machine (on Windows, check `%LOCALAPPDATA%\Programs\Antigravity`, `%LOCALAPPDATA%\Antigravity`, or where `Antigravity.exe` is located; on macOS, check `/Applications/Antigravity.app`).
   - Run:
     ```bash
     node install.mjs --path "<DETECTED_ANTIGRAVITY_PATH>"
     ```
4. Once `install.mjs` succeeds, instruct the user to **restart Antigravity** (or reload window). After restarting, a **"Theme Mod"** button will appear at the bottom-left (shortcut: `Alt + T`).

## Uninstallation Steps
To completely uninstall and restore Antigravity to its default theme:
1. Run:
   ```bash
   node install.mjs --uninstall
   ```
   (Pass `--path "<ANTIGRAVITY_PATH>"` if a custom path was used during install.)
2. Instruct the user to **restart Antigravity**.
