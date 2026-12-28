# Design Oasis — design system

The reference for how the UI is built here. Tokens live in `src/app/globals.css`
(`@theme`); this explains the system around them. Read alongside `AGENTS.md`.

---

## 1. The idea

Design Oasis is an architecture firm that also develops. The site should read calm
and evidence-led: big photography, thin rules, generous air, plain facts.

Mostly warm neutral paper, with the logo's navy and lime as accents. Interaction
ideas come from Remy Shoots (the view morph) and Pinnacl (the draggable hero, the
column rules).

## 2. Tokens

Never hardcode a hex or a px in a component. If a value is not a token, add it first.

| Group     | Tokens                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| Surfaces  | `canvas` (bone) · `surface-muted` (stone) · `surface` (white, inputs only)     |
| Ground    | `navy-950` (ink: hero, footer) · `navy-900` (the logo navy) · `navy-800`       |
| Accent    | `lime` (the logo lime) · `lime-dark` · `lime-light` · `lime-wash`              |
| Lines     | `border` · `border-strong`                                                     |
| Text      | `foreground` · `muted` · `text-label` + `tracking-label` (the 12px caps label) |
| Semantic  | `dark` · `light` · `accent` — aliases so components name intent                |
| Type      | `font-display` (Archivo, light) · `font-sans` (Geist)                          |
| Radii     | `sm` 4 · `lg` 8 · `2xl` 12 — tight; this is architecture                       |
| Elevation | `shadow-card` · `shadow-raised` · `shadow-modal`                               |
| Chrome    | `spacing-gutter` · `spacing-header` · `spacing-header-offset`                  |

**The logo colours are accents, not grounds.** Pages alternate `canvas` and
`surface-muted`; only the hero and the footer are dark, in the ink `navy-950`, which
is the logo navy deepened and turned away from violet. Lime is for the main button,
active states and focus. Pure white is never a section ground.

> Navy and lime are sampled from the brand logo PNGs. Reconcile against the real
> brand values before they are treated as final.

### Fonts must sit on `<html>`

`--font-display` is declared on `:root`, and a `var()` inside a custom property
resolves in the scope where it is **declared**. Put the `next/font` variable classes
on `<body>` and every font token computes to invalid and silently falls back. They
belong on `<html>`.

## 3. Motion

Defined once in `src/lib/config/motion.ts`. Nothing specifies its own duration or
easing at a call site.

```
ease.out    cubic-bezier(0.16, 1, 0.3, 1)     entrances, reveals
ease.morph  cubic-bezier(0.65, 0, 0.35, 1)    layout morphs, view changes
duration    micro .18 · standard .42 · reveal .8 · page .6   (seconds)
stagger     .06 between siblings
```

Four patterns carry the site:

1. **Image reveal** (`ImageReveal`) — a clip-path wipe from the bottom while the image
   scales 1.08 → 1, so the photograph settles rather than fades. While it crosses the
   viewport the photograph then drifts inside its frame (`depth`, default
   `DEPTH.image`), so every picture on the site sits some way behind its frame.
2. **Line-masked text** (`RevealText`): the hero headline only, split by line, each
   line rising out of an overflow mask. Other text is simply there when you arrive;
   fading every block in as it scrolls into view is one of the commonest marks of a
   generated site. `Reveal` remains for the JV diagram, where it sequences a drawing.
3. **Pinned ground** — the hero's stage is `fixed` inside a tall section clipped by
   `[clip-path:inset(0)]`, so the scroll drives it and the page below rises over it.
4. **Lenis smooth scroll** under everything.

### Depth

The site should feel like objects, not a screen. Depth is the second motion language,
and its values live in `DEPTH` in `lib/config/motion.ts` — distances, tilt angle,
perspective. One WebGL scene (the hero); everything else is CSS 3D and scroll-linked
transforms, which cost nothing on the GPU.

| Primitive       | What it is                                                     | Used on                     |
| --------------- | -------------------------------------------------------------- | --------------------------- |
| `Parallax`      | Moves at a different rate from the page; `depth` + is nearer   | Featured work, sample board |
| `ParallaxCover` | A full-bleed photo that sinks slower than its frame on exit    | Project cover               |
| `Unfold`        | Starts lying flat like a drawing on a table, rises to face you | Floor plans (none yet)      |
| `Tilt`          | Leans toward the mouse like a mounted print; mouse only        | Project cards, swatches     |
| `TiltLayer`     | Sits behind its `Tilt` frame, shifting against the lean        | The photo inside a card     |
| `TiltGlare`     | A sheen that follows the pointer across a `Tilt`               | Cards, swatches             |
| `ScrollWindow`  | Shows its child while a scroll progress sits in a window       | Hero captions               |
| `DrawRule`      | A hairline that draws itself in from one end, like a pen line  | JV diagram, title block     |
| `DriftRow`      | A strip wider than the page that slides sideways with scroll   | Studio work strip           |

Inner pages each get one object of their own rather than more text: services pictures
each line of work with the project that shows it best (`project` in
`lib/config/services.ts`); partner draws the joint venture (`features/partner`); studio
pins the work up in a `DriftRow` and puts faces to the team; contact sets the studio's
particulars as a drawing title block. Every editorial picture goes through `Plate`
(`components/shared/plate.tsx`), so captions read the same everywhere: title, then
particulars.

`DriftRow` only drifts from `lg` up. On a phone it is a swipeable, snapping strip, since
six frames tied to a short page would race past.

Nothing on the site floats a picture over text on hover. The services sector list
carries each sector's picture as a small print at the end of its row instead: always
visible, so it works on touch and never covers the words it belongs to.

Every scroll-linked element carries `data-parallax`, and the reduced-motion block in
`globals.css` pins them all flat. `Tilt` simply ignores the pointer under reduced
motion. Parallax is switched off below `lg` (`max-lg:transform-none!`) wherever it
only makes sense against a multi-column composition.

`ScrollWindow` builds its keyframes across the full 0…1 range on purpose: Motion can
hand a scroll-linked opacity to the browser's animation engine, and there a keyframe
list that stops short of either end is filled back toward the resting value — a
caption that has faded out drifts back in.

Reduced motion is handled in CSS, not by branching components on it. The server
cannot know the preference, so a component that renders different markup for it
mismatches on hydration — `MotionConfig reducedMotion="user"` plus the
`prefers-reduced-motion` block in `globals.css` neutralise the motion instead,
and every component renders one tree.

### `ImageReveal` has three layers on purpose

IntersectionObserver computes its ratio **after** clipping. An element that starts at
`clip-path: inset(100%)` reports a ratio of zero and can never satisfy
`viewport.amount` — it hides itself from its own trigger. So the observed element
carries no clip; the clip sits on a child that inherits the variant state.

## 4. Headings

The container is 1600px. A single left column caps the title at 768px and strands
half the measure, so `SectionHeading` has three shapes:

| `layout`  | Shape                                               | Use for                               |
| --------- | --------------------------------------------------- | ------------------------------------- |
| `stacked` | One column. The default.                            | Headings already inside a grid column |
| `split`   | 12-col — title cols 1–7, lede and `aside` cols 8–12 | Almost everything else                |
| `wide`    | One column, title to ~1100px at a larger size       | Short titles carrying no lede         |

`stacked` is the default deliberately: this component is sometimes passed _into_ a
grid column (home `#landowners`, partner `#submit`), and splitting there would nest
a split inside a split. Sections opt in.

`split` bottom-aligns its two columns when the right side is a lede alone — a single
sentence top-aligned against a three-line title reads as an accident. With an `aside`
the right column becomes the taller of the two, so those top-align instead.

`lede` takes a string or an array of strings, which is how the home page carries two
paragraphs. `aside` is anything else for the right column, such as a `JumpList` of
the sections that follow.

### The hero is exempt

The hero is the one surface that keeps its empty space. It carries a headline and
nothing else, because that space is the drag surface — prose over the
scene competes with the affordance and eats the area you would grab. The firm's
description lives in the `#approach` section instead.

## 5. Components

- `components/ui/` — `Button`, `Badge`, `Input`, `Textarea`. Squared, not pill.
- `components/motion/` — every animation in the app goes through these.
- `components/chrome/` — `ColumnRules`, the editorial hairline overlay.
- `components/layout/` — `Container`, `Section`, `PageHeader`, `SiteHeader`, `SiteFooter`.
- `components/forms/` — `FormField` (label + control + error in one).
- `components/shared/` — `BrandLogo`, `SectionHeading`, `Plate`, `JumpList`.

`Section` takes `tone` (`canvas` · `muted` · `dark`) and `rules`. A `dark` section
marks itself for the header, which switches to light type over it.
`className` lands on the `<section>`; use `contentClassName` for the inner block.

`PageHeader` is the top of every page that does not open on the hero — it clears the
fixed header once, and renders the page's `h1`. Exactly one `h1` per page.

## 6. Not looking generated

The site was checked against the published lists of AI-generated design and writing
tells (Paralect's 21 patterns, Developers Digest, Sailop, 21st.dev, and Wikipedia's
"Signs of AI writing"). Keep it clear of them:

- **No eyebrows.** No small caps label above a heading that only names the section.
  Caps labels are for real particulars: table heads, drawing data, a sector name.
- **No decorative numbering.** No `01 / 02 / 03` on lists that are not a sequence.
- **No stat bands.** A number goes in a sentence where it is a fact, not in a row of
  big figures.
- **No custom cursor, no magnetic hover, no blur-glass header.** The native cursor,
  with `cursor-grab` where something drags.
- **No fade-in on text** (see Motion).
- **Copy:** sentence-case headings without full stops; no em dashes; no "not X, but Y"
  or "Y rather than X" constructions; no aphorisms; no lists of three for rhythm.
  Say what the firm does in the words a client would use.
- **Facts only from the client.** Project write-ups say what the company profile
  says and nothing more. Anything else waits for the client to supply it.

## 7. The hero

**A model on a table.** A study villa, built in three.js from boxes at true size, stands
on a navy plinth with a lime pinstripe in a dark studio. The card it stands on is its
own site plan — grid axes, a dimension string, north point and scale bar are drawn on
it. Scrolling through the 320svh section:

| Progress    | Beat          | Scene                                                             |
| ----------- | ------------- | ----------------------------------------------------------------- |
| 0.00 – 0.30 | The site      | Three-quarter view, morning sun, the model whole                  |
| 0.30 – 0.62 | The structure | Storeys lift apart into an exploded view; the camera rises        |
| 0.66 – 1.00 | The interior  | Storeys close, the roof lifts away, dusk falls, the lamps come on |

Throughout, the sun runs a real dawn-to-dusk study (the title block's clock is live),
the pointer leans the camera a few degrees, and dragging turns the turntable with
inertia; it drifts home a few seconds after release.

- `scenes/maquette/timeline.ts` — the whole choreography as pure functions of scroll
  progress: camera shots, explode, roof-off, dusk, sun. `BEATS` is shared with the DOM
  captions so copy and camera cannot drift.
- `scenes/maquette/maquette.tsx` — the `Director`, the one component that owns time.
- `scenes/maquette/building.tsx`, `furniture.tsx`, `site.tsx` — the model, in metres.
- `scenes/maquette/palette.ts` — reads `--color-material-*` and brand tokens at runtime.
  The model carries no hex of its own; the materials board on the home page paints
  from the same tokens.

**Quality.** High tier adds N8AO ambient occlusion (what makes a white model read as
physical) and bloom thresholded so only lamp shades glow. Coarse pointers start on
low; `PerformanceMonitor` drops anyone to low and never climbs back. The loop stops
when the hero is off screen. Under reduced motion the camera holds its opening shot.

**Posters.** `public/hero/poster-wide.jpg` and `poster-tall.jpg` are renders of the
live scene's opening shot at the same lens shift, so the crossfade to WebGL is
invisible. Re-render them whenever the model or opening shot changes — load the page,
hide everything but the canvas, capture at 2400×1350 and 1080×1920.

The scene loads through `next/dynamic` with `ssr: false` behind the poster, and refuses
to load at all on no-WebGL, `saveData`, or under 4 GiB device memory — the poster stays
and the captions still change with scroll.

**The header** reads what is behind it: any element marked `data-header-theme="dark"`
(the hero, a project cover) keeps it transparent with light type, however far the page
has scrolled.

**Scrims are set for a bright image.** `bg-hero-scrim` is shaped around where the copy
is. `bg-cover-scrim` is a separate, bottom-weighted utility for the project cover. They
are kept apart on purpose: a left-lit hero and a bottom-lit cover want opposite things.

## 8. Placeholders to replace

| What                | Where                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Logo lockup         | `components/shared/brand-logo.tsx` (drawn)                                                   |
| Hero model          | A study, not a Design Oasis project — swap for a real scheme when one is cleared to show     |
| Floor plans         | None shown. `FloorPlanExplorer` is ready for real drawings; add `floorPlan` to a project     |
| Project status/year | Not in the company profile; confirm each with the client                                     |
| Project photography | Renders from the company profile, ~1000px wide; `public/projects/`, swap for full-size files |
| Team portraits      | Cropped from the company profile; `public/team/`, swap for one matched set of headshots      |
