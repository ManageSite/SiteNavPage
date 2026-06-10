# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static navigation page for `mythlogos.top`, hosted on Vercel. It serves as a landing page linking to three sub-sites:
- [blog.mythlogos.top](https://blog.mythlogos.top)
- [note.mythlogos.top](https://note.mythlogos.top)
- [img.mythlogos.top](https://img.mythlogos.top)

There is no build system, package manager, or test framework. The site consists of plain HTML, CSS, and JavaScript served as static files.

## Development Commands

Since this is a static site, there are no build or test commands. To preview locally:

```bash
# Serve with any static file server, e.g.
python -m http.server 8000
npx serve .
```

Then open `http://localhost:8000`.

## Deployment

The site auto-deploys to Vercel from the `main` branch on GitHub (`origin` remote). The custom domain `www.mythlogos.top` is configured via the `CNAME` file.

**Branches:**
- `master` — default local branch
- `main` — remote default branch (deployed to production)
- `dev` — local development branch

## Architecture

### File Relationships

The `index.html` loads `assets/css/style.css` and **`assets/js/main.min.js`** (the obfuscated production script). However, **editable source changes should be made to `assets/js/main.js`** (the readable, unobfuscated version). `assets/js/main.min.js` appears to be derived from `assets/js/main.js` via obfuscation/minification. `assets/js/legacy/scriptjm.js` is an older obfuscated version that is no longer referenced.

After modifying `assets/js/main.js`, you will need to regenerate `assets/js/main.min.js` with the obfuscation tool used by the project (not defined in-repo) or update `index.html` to point to `assets/js/main.js` for testing.

### Waterfall Background (`WaterfallBackground` class)

The page’s animated background is managed by the `WaterfallBackground` class in `assets/js/main.js`:

- **Dual-wrapper infinite scroll**: Each column contains two identical `.column-wrapper` divs. As one wrapper scrolls completely out of view, its twin takes over, creating a seamless loop driven by `requestAnimationFrame`.
- **State management**: `scrollPositions` (a `Map`) tracks each column’s current `position` and `height`. `baseColumnHeight` stores the first column’s computed height to synchronize offsets.
- **Bidirectional scrolling**: The `startAutoScroll(speed)` method supports both positive and negative scroll speeds. Speed is applied per-frame via `translateY` transforms.
- **Dynamic re-initialization**: Changing the column count via the control panel triggers `init()`, which destroys and rebuilds all columns with freshly shuffled images.

### CSS Custom Properties Bridge

`assets/css/style.css` defines a `:root` block of CSS custom properties (e.g., `--image-opacity`, `--column-count`, `--bg-rotate-degree`). The control-panel event listeners in `WaterfallBackground.setupControls()` update these properties on `document.documentElement.style` in real time, allowing the JavaScript to drive visual changes without inline styles on individual elements.

### Control Panel

The floating control panel (bottom-right) is a fixed-position overlay with collapsible UI. Its minimize/expand state is toggled via the `.minimized` class and a `+`/`-` button. All slider values are displayed in sibling `<span>` elements updated during `input` events.
