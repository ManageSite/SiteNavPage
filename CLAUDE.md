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

`index.html` loads `assets/css/style.css` and `assets/js/main.js` directly. Changes to either file are available when the page is reloaded.

### Waterfall Background (`WaterfallBackground` class)

The page’s animated background is managed by the `WaterfallBackground` class in `assets/js/main.js`:

- **Initial render and images**: The navigation renders before the background is initialized. Each column contains two copies of a sequence sized to its viewport height plus a buffer. The image slots have explicit sizes and request low-priority Unsplash thumbnails in width buckets.
- **Responsive layout**: `ResizeObserver` updates column geometry after a resize or column gap change. Image gap changes update the sequence height directly. The column count slider updates its readout during input and rebuilds columns when the value is committed.
- **Bidirectional scrolling**: Each column moves a single track and wraps at the height of one sequence. Distance is based on elapsed time. The loop stops when paused, when the speed is zero, or while the page is hidden. The initial pause state follows the system's reduced-motion preference.

### CSS Custom Properties Bridge

`assets/css/style.css` defines a `:root` block of CSS custom properties (e.g., `--image-opacity`, `--column-count`, `--bg-rotate-degree`). The control-panel event listeners in `WaterfallBackground.setupControls()` update these properties on `document.documentElement.style` in real time, allowing the JavaScript to drive visual changes without inline styles on individual elements.

### Control Panel

The floating control panel uses a disclosure button with `aria-expanded` and a content area hidden while collapsed. Each slider has a label and a readout updated during `input` events. The play/pause button controls the background animation independently of the speed slider.
