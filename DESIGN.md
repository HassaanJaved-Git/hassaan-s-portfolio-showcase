# Design system: Curing Light

The portfolio is one continuous 3D scene in a dark operatory, lit by the blue lamp dentists use to cure composite. The real work leads every section: websites play inside a 3D browser, the app runs on a 3D phone, and the skills are a glass stack you can pull apart. The dental thread is a hint, never a costume.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ground` | `#07090C` | Page ground, with a cool curing-lamp pool behind the rig |
| `--ground-deep` / `--surface` | `#0D1117` / `#11161E` | Lamp falloff, active rows, image wells |
| `--fg` | `#ECEFE8` | Porcelain text and headings |
| `--fg-soft` | `#9AA3AD` | Secondary text (8:1 on ground) |
| `--curing` | `#3D6BFF` | Fills: primary buttons, active layer chip, active 3D plate, rim light |
| `--curing-ink` | `#85A2FF` | Links and focus rings on dark (8:1) |
| `--live` | `#FF5247` | Live status dots only |

Tailwind: `ground`, `ground-deep`, `ground-surface`, `fg`, `fg-soft`, `curing` (text), `curing-fill`, `live`.

## Type

One family, **Schibsted Grotesk** (variable 400–900); Urdu falls back to Noto Naskh Arabic / Segoe UI.
`.display` (hero name, 800, -0.035em), `.heading` (section and project titles, 750, -0.03em), body 1.04–1.1rem at 1.6 line height, measure ≤ 56ch. No eyebrows, no monospace costume.

## Components

- `.btn-primary`: curing-blue pill with an offset blue shadow. `.btn-quiet`: hairline porcelain border.
- Links: curing-ink with a 30% underline that fills on hover, plus a nudging `ArrowUpRight`.
- Skills rows: buttons with a layer code chip (UI, APP, CMS, API, OPS); the active row gets a surface tint, a blue border and expands its tags.
- `.live-dot`: red dot with an expanding ring (static under reduced motion).

## 3D scene (`src/three/`)

- One fixed `<Canvas>` behind the DOM, a lazy chunk loaded after first paint (`SceneHost`), `flat` colour, DPR 1–1.75 with an automatic drop to 1 on slow GPUs. Without WebGL the page stays complete.
- Lights: warm key from above, curing-blue rim from behind, a blue point fill; reflections from three's `RoomEnvironment` baked once into a PMREM map.
- Objects: graphite browser slab, iridescent phone, and the five-plate glass **Stack** with data packets rising through it. Geometry is procedural (`RoundedBoxGeometry`, `roundedRect`).
- Choreography: `sceneState.stage` (0 hero → 4 contact) comes from ScrollTrigger in `pages/Home.tsx`; each section has a pose frame in `Scene.tsx`.
- Work section: one device per project. Website projects bring the browser forward and send the phone off stage, and vice versa for the app. `sceneState.projectProgress` (scroll through a project's block) scrolls a tall full-page capture inside the browser (`scroll` in `profile.ts`) and steps the phone through the store screenshots (`screens`).
- Skills section: `activeSkill` slides that plate out toward the viewer and lights it blue.
- Scrolling: Lenis (`src/lib/smoothScroll.ts`, lerp 0.085) runs on GSAP's ticker so ScrollTrigger and the 3D read one eased position; anchors, route jumps and the mobile-menu lock go through it. Touch keeps native scrolling; reduced motion keeps the browser's own.
- Motion: one orchestrated hero entrance, then scroll-driven poses, idle float and pointer tilt. `prefers-reduced-motion` (or `?still`) removes float, tilt and entrance; poses snap.
- Phones: the rig owns the hero, then rises out of frame. Website rows scroll their capture inside a framed image, and the app row shows its three store screens.
- RTL (Urdu): the rig mirrors to the left.

## Assets (`public/work/`)

| File | Source |
|---|---|
| `dentment-web.png`, `dentment-scroll.jpg` | Captured from dent-ment.com with headless Chrome |
| `emilia-web.jpg`, `emilia-scroll.jpg` | Captured from emiliadental.com with headless Chrome (above its pinned services section) |
| `dentment-app-1..3.jpg` | DentMent's Google Play listing screenshots |
| `easyturf.jpg` | Concept render: an HTML/CSS product shot rendered to JPEG, source in `.impeccable/easyturf-render.html`. Labelled "Concept render" on the page |
