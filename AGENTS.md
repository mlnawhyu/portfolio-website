# AGENTS.md

## What this is
A static, single-page bilingual (EN/ID) portfolio for a geophysics student. No framework, no bundler, no build step. Netlify publishes `public/` directly (see `netlify.toml`). The original content came from a hand-written HTML file; it was redesigned and moved here, and the copy was kept the same.

## Files
- `public/index.html`: all content. Sections are `<section class="sec" id="…" data-mk-en="…" data-mk-id="…">`, and the `data-mk-*` attributes give the label used by the depth track.
- `public/styles.css`: design tokens live in `:root`, dark tokens in `:root[data-theme="dark"]`. The `.band` (thesis feature) re-maps the tokens locally so components inside it automatically switch to light-on-dark.
- `public/main.js`: one IIFE with no dependencies.
- `public/img/`: WebP figures. Keep the `width`/`height` attributes on `<img>` accurate so the layout doesn't shift as images load.

## Conventions
- **Bilingual copy:** every visible string is a pair of `<span data-l="en">` / `<span data-l="id">`. CSS hides the inactive language based on `html[data-lang]`. Keep the two counts equal.
- **Theme and language** are set in an inline `<head>` script before paint (localStorage keys `pf-lang`, `pf-theme`) to avoid a flash. That script also adds the `js` class to `<html>`, which gates the reveal-on-scroll and collapsed-tab styles, so the page still reads fine without JS.
- **Layout** uses a 12-column grid utility `.g12`. At ≤960px every `.g12` child collapses to full width.
- **Figures:** `<figure class="fig">` wraps a `<button class="zoom" data-src data-en data-id>` around the image. The lightbox groups images by the nearest `[data-gallery]` ancestor and skips hidden notebook panels.
- **Justified rows:** `.jrow` figures take `style="--r:<width/height>"` so a row ends up the same height whatever the aspect ratios.
- **Seismic canvas** (`#seis`): it is generated deterministically (seeded RNG) and redrawn on resize and theme change. Its colours come from the `--seis-fill`, `--seis-line` and `--rust` CSS variables.
- **Motion:** only `transform` and `opacity` are animated. `prefers-reduced-motion` turns animation off.
- Avoid generic UI patterns (equal card grids, chip clouds, icon tiles). They were the reason for the redesign.
