# Antigravity Ultimate Custom Theme Mod

Mod tema langsung untuk aplikasi desktop **Antigravity** (berbasis Electron/Chromium) dengan **20 Tema Utama**, **20 Tema Bubble Chat + Ornamen 4 Sudut**, **Full Wallpaper Foto/Video (Auto-Palette OKLCH & IndexedDB)**, **Sidebar Kiri Transparan**, **Zen Mode (`Alt+Z`)**, **Hide Sidebar (`Ctrl+B`)**, **Partikel Canvas 2D 60fps**, dan **Ambient Soundscape (Hujan / Angin / Lo-Fi)**.

---

## Cara Install Langsung di Antigravity (1 Prompt)

Salin dan kirim prompt berikut di dalam chat **Antigravity**:

> Clone `https://github.com/fradithoctavianar-eng/antigravity-ultimate-theme`, read `README.md` and `SKILL.md`, and run `node install.mjs` to patch and install this custom theme directly into the Antigravity desktop application (do not open a localhost browser preview).

Setelah selesai, **restart aplikasi Antigravity**. Tombol **✦ Theme Mod** akan muncul di pojok kiri bawah (atau tekan **`Alt + T`**) untuk memilih tema & mengunggah wallpaper.

---

## Cara Install Manual (Terminal / CMD)

```bash
git clone https://github.com/fradithoctavianar-eng/antigravity-ultimate-theme.git
cd antigravity-ultimate-theme
node install.mjs
```

Jika folder Antigravity kamu berada di lokasi khusus:
```bash
node install.mjs --path "C:\Users\NAMAMU\AppData\Local\Programs\Antigravity"
```

---

## Cara Uninstall Langsung dari Antigravity

Salin dan kirim prompt berikut di dalam chat **Antigravity**:

> Read `SKILL.md` in `antigravity-ultimate-theme`, run `node install.mjs --uninstall` to restore Antigravity's original files from backup, remove the cloned folder, and tell me when to restart Antigravity.

Atau lewat terminal:
```bash
cd antigravity-ultimate-theme
node install.mjs --uninstall
```
