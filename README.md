# Lando — F1 driver site recreation

A from-scratch recreation of the layout, motion and feel of a modern Formula 1 driver website, built as a coding exercise.

> **Unofficial fan-made design study.** Not affiliated with, endorsed by or connected to Lando Norris, McLaren or Formula 1. No code, images, fonts or other files from the original site are used. All copy is original, the partner wordmarks are fictional placeholders, and every visual (helmets, "photos", circuits, garments, backgrounds) is generated in code.

## What's inside

- **Procedural 3D helmet** (Three.js): the shell, visor, painted livery and inner liner are generated at runtime. Hovering the hero helmet cuts an "x-ray" hole through the shell with a custom shader, revealing the wireframe and liner underneath.
- **Generated art**: topographic backgrounds use Perlin noise + marching squares; helmets, scenes, circuits and merch are SVG drawn from seeded random numbers (`assets/js/art.js`).
- **Scroll choreography** (GSAP ScrollTrigger + Lenis smooth scroll): pinned marquee message, word-by-word manifesto, colour-shifting parallax gallery, horizontal junior-career rail, fanned social cards, drawn scribbles.
- **Page transitions and loader**: a curtain with a load counter on first visit, then a quick wipe between pages.
- **Data-driven pages**: calendar, results, career stats, helmet grid and the live countdown to the next race are rendered from `assets/js/data.js`.
- **Four pages**: Home, On Track, Off Track, Calendar, plus a full-screen menu with previews.
- Responsive down to phone width, keyboard accessible menu, and `prefers-reduced-motion` support.

## Structure

```
index.html          Home
on-track.html       Results, stats, wins, junior career, next race
off-track.html      Personal projects
calendar.html       2026 calendar, track visualiser, results
assets/css/main.css All styles
assets/js/data.js   Site data (races, results, helmets, partners)
assets/js/art.js    Procedural art: noise, contours, helmets, scenes
assets/js/main.js   Partials, transitions, menu, rendering, animations
assets/js/helmet3d.js  Three.js helmet with x-ray shader
```

## Run locally

It is a static site with no build step. Serve the folder with any static server, for example:

```bash
npx serve .
```

Then open the printed URL. (Opening the HTML file directly from disk will not load the 3D helmet, because ES modules need to be served over HTTP.)

## Deploy

Works as-is on GitHub Pages: Settings → Pages → deploy from the `main` branch, root folder.

## Credits

- [Three.js](https://threejs.org), [GSAP](https://gsap.com) + ScrollTrigger, [Lenis](https://lenis.darkroom.engineering), loaded from public CDNs.
- Fonts: [Archivo](https://fonts.google.com/specimen/Archivo) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) via Google Fonts.
