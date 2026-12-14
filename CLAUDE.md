# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A slideshow recapping 2026 in running, styled like Spotify Wrapped. It is a static site with no build step, no package manager and no tests. The same deck renders in three formats: web (16:9), Instagram Reel (9:16) and Instagram post (3:4). It exports PNGs per slide (or a zip of all slides) and a video recording.

## Run

```sh
python3 serve.py   # then open http://localhost:8765 (no-cache; plain `python3 -m http.server 8765` also works but caches JS/CSS)
```

Always serve it over HTTP, not `file://`. html-to-image has to fetch the fonts and images from the same origin, or PNG and video export break.

URL params:
- `?format=web|reel|post#<1-based slide>` picks the format and the slide.
- `&clean=1` hides the toolbar, counter and nav buttons.
- `&still=1` turns off all entrance animations and the count-up. Use it for deterministic screenshots.
- `&ink=<hex>` (no `#`) sets the colour of the name on the cover, overriding the toolbar picker. The picker sets `--cover-ink` on `:root` (default `#FFD08F`) and remembers it in `localStorage`.

Keyboard shortcuts:
- `←` / `→` / `Space`: move between slides
- `P`: play or pause autoplay
- `H`: toggle the toolbar, counter and nav buttons
- `1` / `2` / `3`: switch to web, reel or post format

## Verifying visual changes

Headless Chrome screenshots work well. Use the stage's aspect ratio as the window size, and give each instance its own `--user-data-dir`, because parallel runs that share a profile produce blank shots:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=<tmp>/p-reel \
  --hide-scrollbars --window-size=540,960 --virtual-time-budget=4000 \
  --screenshot=<tmp>/reel-2.png "http://localhost:8765/?format=reel&clean=1&still=1#2"
```

Always pass `still=1`. Under `--virtual-time-budget`, the rAF-driven count-up stalls the CSS animations, and slides come out half-faded.

`window.YIRPlayer` exposes `go`, `snapshot(i)`, `exportAllPngs`, `recordVideo` and `state`. A test can drive these over Chrome DevTools Protocol, for example `snapshot(i).then(c => c.toDataURL())`.

## Architecture

The scripts load in a fixed order as plain `<script>` tags, each attaching to `window`:

1. **`data.js`** sets `window.YIR`. Every piece of content lives here: numbers, races, PRs, highlights, pacer races, medals and thanks. Content edits belong here, not in templates. Each `photo` field is a path under `photos/`, or `""` for a striped placeholder. A missing file falls back to the placeholder through `onerror`.
   - Photo filenames are lowercase `.jpg` (hosting is case-sensitive). Commit only web-sized copies: keep the full-size originals in `photos/originals/` (gitignored), then write a copy at most 1600px on the long side, rotated by EXIF and with all metadata removed (the repo is public, so GPS tags must not be pushed). Use Pillow: `ImageOps.exif_transpose`, `thumbnail((1600,1600))`, then `save(quality=82)` with no `exif=` argument. Exception: shoe images in `photos/shoes/` and medal images in `photos/medals/` are transparent `.png` cutouts (trimmed, at most 800px), shown with no background or border.
2. **`decor.js`** sets `window.Decor`. It has SVG generators: `splatter`, `speedLines` and `barChart` (monthly km). They use a seeded PRNG (mulberry32), so the decoration is identical in the web view, PNG export and video frames. Keep seeds fixed.
3. **`slides.js`** sets `window.Slides.buildDeck(formatName)`. It returns an ordered array of `{ key, label, theme, html }`.
   - `theme` is one of `light`, `dark`, `orange` or `image`, and maps to the `.theme-*` classes.
   - `highlights` expands to one slide per entry.
   - Only the chart takes per-format pixel sizes in JS (the `CHART` table). Every other per-format difference lives in CSS.
4. **`app.js`** is the player.
   - `render()` rebuilds the whole deck whenever the format changes.
   - The stage always has the format's real pixel size (`FORMATS`), centered and fitted to the window with a CSS `transform: scale`.

### Format system

The stage carries `data-format`. `styles.css` defines per-format scale variables on `.stage[data-format=…]`: `--pad`, `--pad-t`, `--pad-b`, `--fs-hero`, `--fs-h1`, `--fs-stat` and so on. Layout overrides go in rules scoped by format.

The Reel format's `--pad-t: 220px` and `--pad-b: 340px` keep content out of the areas Instagram covers with its UI. Preserve them.

When adding a slide, check all three formats.

### Animation vs. export

- Elements with `.anim` (staggered by the inline `--d` variable), the chart bars and value labels, and `.splat` animate only inside `.slide.is-active`.
- Exports render the slide offscreen in `#capture-host` inside a `.stage--capture` wrapper. CSS there forces every animated element to its final state, and `?still=1` adds `.no-anim` with the same effect. Any new animated element must be added to those override selectors, or it is captured mid-animation or invisible.
- Count-up numbers already hold their final value in the HTML, and `countUp` animates them only on the live stage.

### Exports (`app.js`)

- **PNG export:** `snapshot(i, scale)` calls `htmlToImage.toCanvas` at full stage size with `pixelRatio: scale`. Single and zip PNG exports pass `PNG_SCALE` (2), so a reel PNG is 2160×3840; video frames use the default 1×.
- **Video export:** `recordVideo()` snapshots every slide, then plays them on a canvas with a slow zoom and an orange wipe transition. `MediaRecorder` captures the canvas in real time.
  - Container: mp4 (H.264) when the browser supports it, otherwise webm.
  - Timing comes from the `VIDEO` constant.
  - The video is made of stills, so live animations such as the chart drawing in don't appear in it.

### External dependencies

Two CDN scripts are loaded from `index.html`: `html-to-image@1.11.11` and `jszip@3.10.1`.

## Style

The look mirrors the user's site, jay-han.com/pace-calculator:
- **Colours:** black, white, grays, and hot orange `#FE4A00` as the accent. In headings, colons use `.accent` / `.kicker__c`, an echo of the site's `Pace : Calculator` hero.
- **Fonts:** the display font Cafe24PROUP and the body font Geist, both self-hosted in `assets/fonts/`.
- **Images:** `assets/img/header-bg.jpg` and `footer-bg.jpg` come from that site.
- **Visual language:** thin divider lines, pill shapes, and splatter or speed-line decoration.

## Immersive version (`immersive.html`, branch `immersive-slide`)

A second take, 9:16 only, as one long scroll instead of a slide player. It reuses `data.js` (and `Decor` from `decor.js`) but has its own `immersive.js` and `immersive.css`. Open `http://localhost:8765/immersive.html` (`?still=1` shows everything in its final state; `&ink=<hex>` works as on the deck).

- Everything is sized in `cqw` of the `.reel` column (`width: min(100vw, 100svh * 9/16)`), so it scales to any window.
- A second accent, lane blue `--blue: #2B47FF`, sits next to the orange. `brands[].cn` marks Chinese brands, which are blue in the brand lap.
- **The track line:** every `[data-tp]` element is a waypoint, and the line passes through them in DOM order (`data-tp="l|r|t|b"` picks an edge). Edit waypoints by moving those elements, not by editing coordinates in JS. The path is Catmull-Rom with clamped control points, so it never loops back up. It is drawn up to the point at 62% of the viewport height (`HEAD`).
- Each scene's `data-line` (orange | white | black) sets the line colour over that scene. The colour is applied with per-colour clip paths.
