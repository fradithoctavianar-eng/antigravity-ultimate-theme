---
name: antigravity-ultimate-theme
description: >-
  Install, inspect, configure, or uninstall the Antigravity Ultimate Custom Theme Mod
  (20 main themes, 20 ornamental chat bubble themes, persistent photo/video wallpapers
  with OKLCH auto-palette extraction, 60fps Canvas particles, and procedural ambient
  soundscapes) for Antigravity, Cursor, VS Code, or Windsurf desktop applications.
---

# Antigravity Ultimate Custom Theme Mod (Plugin Skill)

This skill is bundled inside the `antigravity-ultimate-theme` Antigravity plugin. The installer script is located at `../../install.mjs` relative to this file.

## Important Rules

1. **Do NOT launch a localhost preview server** unless the user explicitly asks to preview `index.html`.
2. **Always preview with `--dry-run` first**, and respect terminal sandbox / OS permission boundaries. If writing to the host IDE directory is blocked by the sandbox, provide the exact terminal command for the user to run directly.

## Commands

Run from the plugin root directory (two levels up from this `SKILL.md`):

- **Dry run (no changes made):**
  ```bash
  node install.mjs --dry-run
  ```
- **Install (Antigravity default, or `--target cursor|vscode|windsurf|all`):**
  ```bash
  node install.mjs
  ```
- **Install on Antigravity App 2.0 via CDP daemon (no `workbench.html` patch):**
  ```bash
  node install.mjs --cdp
  ```
- **Check installation status:**
  ```bash
  node install.mjs --status
  # Or for CDP mode: node install.mjs --cdp --status
  ```
- **Uninstall & restore original backup:**
  ```bash
  node install.mjs --uninstall
  # Or for CDP mode: node install.mjs --cdp --uninstall
  ```

After installing or uninstalling, remind the user to **restart the IDE**. Once active, press **`Alt + T`** (or click **Theme Mod** at the bottom-left) to open the customization drawer.
