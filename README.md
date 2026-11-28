# Maulana Wahyu Prasetyo — Geophysics Portfolio

Personal portfolio for Maulana Wahyu Prasetyo, a Geophysical Engineering student at ITS Surabaya. It covers his undergraduate thesis (Bayesian petrophysical inversion with a Gaussian Mixture Model, presented at ICGERE 2026), the HAGI seismic interpretation competition, field and acquisition projects, Python work, event leadership, highlights, skills, and contact details.

The site is bilingual (English / Bahasa Indonesia) and has light and dark themes.

## Design

The visual language is a geophysicist's field notebook: warm paper, ink, and one rust accent.

- **Depth track:** a well-log style ruler on the left edge (desktop) that reads out "depth" as you scroll, with a marker at each section.
- **Seismic hero:** an animated synthetic seismic section (wiggle traces with variable-area fill, a picked horizon and a fault) drawn on a canvas behind the portrait.
- **Editorial case studies:** the thesis is a dark feature band with a margin column, narrative run-in headings and a six-notebook workflow line. The other projects use different layouts (pinned photos, staggered figures, a photo mosaic, a notebook browser) so the page doesn't feel like one repeated template.
- **Stratigraphic timeline:** highlights are shown as a stratigraphic column, youngest layer on top.

## Technology

- Plain HTML, CSS and vanilla JavaScript. There is no framework and no build step.
- Google Fonts: Newsreader (serif), Schibsted Grotesk (sans), IBM Plex Mono.
- Hosted on Netlify as a static site (`netlify.toml` publishes `public/`).

## Project structure

```
public/
  index.html   all content (EN + ID copy side by side)
  styles.css   design tokens, layout, responsive rules
  main.js      language/theme, depth track, seismic canvas, tabs, lightbox, reveal, copy
  favicon.svg
  img/         project figures and photos (WebP)
netlify.toml
```

## Running locally

Any static file server works, for example:

```bash
npx serve public
# or, with Netlify features emulated:
netlify dev
```

## Editing content

- Every piece of visible text exists twice, as `<span data-l="en">…</span><span data-l="id">…</span>`. Update both.
- To add a figure, copy an existing `<figure class="fig">` block, put the image in `public/img/`, and set the `data-src`, `data-en` and `data-id` attributes. The lightbox picks it up automatically and lets visitors browse within the same `data-gallery` group.
