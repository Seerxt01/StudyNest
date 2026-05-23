# StudyNest 🌿

**An immersive Pomodoro focus timer with cinematic theme atmospheres.**

---

## Features

- **3 Immersive Themes**
  - 🟠 **Rainy Café** — animated rain, warm amber glow, cozy dark wooden tones
  - 🟢 **Forest Focus** — floating particles, drifting fog layers, emerald glassmorphism
  - 🟣 **Midnight Gradient** — animated blur orbs, purple/blue neon glassmorphism

- **Premium Pomodoro Timer** — circular animated ring, glowing pulse, 25 / 5 / 15 min modes
- **Ambience Panel** — per-theme sound labels (sound playback can be wired to real audio files)
- **Focus Tasks** — add and check off tasks (persisted in localStorage)
- **Session Tracker** — dot grid + cumulative minutes counter
- **Keyboard Shortcuts** — `Space` play/pause · `R` reset · `1` / `2` / `3` switch themes

---

## Deploy

### Option 1 — Open directly
Just open `index.html` in any modern browser. No server required.

### Option 2 — Static host (Netlify / Vercel / GitHub Pages)
Drop the entire folder (3 files) into:
- **Netlify Drop**: drag folder to [app.netlify.com/drop](https://app.netlify.com/drop)
- **Vercel**: `npx vercel` inside the folder
- **GitHub Pages**: push to a repo, enable Pages from the repo settings

### Option 3 — Local dev server
```bash
npx serve .
# or
python3 -m http.server 3000
```

---

## File Structure

```
studynest/
├── index.html   — Markup & SVG timer gradients
├── style.css    — All theme variables, animations, glassmorphism
└── app.js       — Timer logic, theme switching, tasks, keyboard shortcuts
```

---

## Customising

**Change timer durations** — Edit the `data-mins` attributes in `index.html`:
```html
<button class="mode-tab" data-mode="short" data-mins="10" ...>
```

**Add real sounds** — In `app.js`, extend `toggleSound()` with the Web Audio API or `<audio>` elements keyed by sound `key`.

**Change fonts** — Swap the Google Fonts import in `index.html`. The display font is `Cormorant Garamond`; body is `DM Sans`.

---

Built with vanilla HTML · CSS · JS. Zero dependencies. Zero build step.
