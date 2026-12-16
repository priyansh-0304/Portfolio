---
name: Priyansh Arora — Portfolio
description: "Measured, not vibes: an editorial night gallery of framed, metric-bearing project prints."
colors:
  gallery-paper: "#f2f0e8"
  gallery-paper-deep: "#e8e5d8"
  night-paper: "#0f0f0d"
  night-paper-raised: "#171714"
  exhibition-ink: "#14130f"
  exhibition-ink-soft: "#5b584e"
  night-ink: "#f0ede1"
  night-ink-soft: "#a29e91"
  editors-red: "#b8452e"
  editors-red-bright: "#d4674a"
  room-black: "#080807"
  room-ink: "#f2efe4"
  room-dim: "rgba(242, 239, 228, 0.8)"
  faint-rule: "rgba(20, 19, 15, 0.17)"
typography:
  display:
    fontFamily: "Anton, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 6.5rem)"
    fontWeight: 400
    lineHeight: 0.86
    letterSpacing: "-0.015em"
  page-display:
    fontFamily: "Anton, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(3.4rem, 11vw, 9.6rem)"
    fontWeight: 400
    lineHeight: 0.85
  serif-accent:
    fontFamily: "Newsreader, Georgia, serif"
    fontStyle: italic
    fontWeight: 300
    lineHeight: 1
  body:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.02rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'IBM Plex Mono', ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.14em"
rounded:
  pill: "999px"
  circle: "50%"
  sm: "4px"
  xs: "3px"
spacing:
  header: "4.4rem"
  edge: "clamp(1.1rem, 3.2vw, 2.8rem)"
  block: "clamp(2.6rem, 6vw, 5rem)"
  content-max: "82rem"
components:
  button-primary:
    backgroundColor: "{colors.exhibition-ink}"
    textColor: "{colors.gallery-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.85rem 1.35rem"
  button-primary-hover:
    backgroundColor: "{colors.editors-red}"
    textColor: "#ffffff"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.exhibition-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.85rem 1.35rem"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.exhibition-ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.48rem 0.82rem"
  chip-active:
    backgroundColor: "{colors.exhibition-ink}"
    textColor: "{colors.gallery-paper}"
---

# Design System: Priyansh Arora — Portfolio

## Overview

**Creative North Star: "The Night Gallery"**

The portfolio is a dark exhibition room you walk through: thirteen projects hang as framed prints on a curved wall, each carrying one real measured number. Document surfaces (lists, Info, Contact, project sheets) are the printed catalogue that accompanies the room — warm paper in light theme, near-black paper in dark. The room itself stays dark in both themes; light theme brightens the wall to warm white while ceiling, floor, and header bar stay black.

Voice: precise, evidence-first, dry. Aesthetic philosophy: editorial print culture — rules, mono micro-labels, oversized condensed display type paired with light italic serif — subordinated to evidence. Anti-references: SaaS landing-page defaults (Inter-everything, purple-blue gradients, pill-badge heroes), generic portfolio templates, and decoration that carries no information.

**Key Characteristics:**
- Dark 3D room (both themes) with framed, canvas-generated prints; light theme = bright wall, black ceiling/floor/header
- Warm paper catalogue pages; hairline rules; letterspaced mono micro-labels
- Anton caps + Newsreader italic lowercase as the signature type pairing
- One real metric per print; numbers are content, never decoration

## Colors

Warm paper and near-black ink, one restrained editorial red, wall tones for the room.

### Primary
- **Editor's Red** (#b8452e light / #d4674a dark): the single accent — active states, kicker notes, metric numerals on posters, focus in light rooms. Used sparingly; never as a fill for large surfaces.

### Neutral
- **Gallery Paper** (#f2f0e8): light-theme page ground; also the fill of light posters and plaques.
- **Gallery Paper Deep** (#e8e5d8): paper-2 — poster fallback ground, current-row highlight, raised catalogue surfaces.
- **Night Paper** (#0f0f0d) / **Night Paper Raised** (#171714): dark-theme page grounds.
- **Exhibition Ink** (#14130f) / **Exhibition Ink Soft** (#5b584e): primary/secondary text on paper.
- **Night Ink** (#f0ede1) / **Night Ink Soft** (#a29e91): primary/secondary text on dark paper.
- **Faint Rule** (rgba(20,19,15,0.17)): hairlines, borders, dividers in light theme (dark theme uses the light equivalent at 0.17).

### Room (both themes)
- **Room Black** (#080807): ceiling, floor, room ground.
- **Room Ink** (#f2efe4): HUD text and highlights on room surfaces.
- **Room Dim** (rgba(242,239,228,0.8)): secondary HUD text (counter, hints, instructions) over the dark bands.

## Typography

Three open faces only: **Anton** (condensed display, always uppercase), **Newsreader** (serif body + light italic accents), **IBM Plex Mono** (all labels, meta, and controls).

- **Display** (Anton, clamp(2.6rem, 7vw, 6.5rem), lh 0.86): room hero title only, paired with an italic Newsreader lowercase word.
- **Page Display** (Anton, clamp(3.4rem, 11vw, 9.6rem), lh 0.85): Info/Contact/List heroes, same italic pairing.
- **Serif Accent** (Newsreader italic 300): the lowercase second word of display headlines; subtitles under project titles.
- **Body** (Newsreader, ~1.02–1.1rem, lh 1.65): prose on catalogue pages and sheets; capped near 36rem measure.
- **Label** (IBM Plex Mono, 0.6875rem/11px floor, letterspacing 0.11–0.16em, uppercase): every control and micro-label. Interactive text never goes below 11px.

## Layout

- Content column max 82rem; page gutter `--edge` clamp(1.1rem, 3.2vw, 2.8rem); section rhythm `--block` clamp(2.6rem, 6vw, 5rem).
- Fixed header 4.4rem (3.9rem ≤860px). Catalogue pages: label-left / body-right section grid collapsing to one column ≤900px.
- Room and Line views are fixed 100svh stages (no page scroll); catalogue pages scroll normally.
- Breakpoints in use: 1100px (search label drops), 1000px, 900px (nav collapses to burger), 860px (header height), 720px (room FOV), 640px (mobile room HUD), 600px (sheet), 560px (footer/header compact), plus max-height 560px (room HUD shrink).

## Elevation & Depth

Flat tonal. Depth comes from the 3D room itself (curved wall, spotlit prints, reflective dark floor) and from print shadows — catalogue UI uses tonal layering (paper / paper-deep) and hairline rules instead of ambient shadows. Posters carry one soft cast shadow; overlays (sheet, palette, popovers) sit on scrim with a single large soft shadow. No stacked cards, no glassmorphism except the paper header's backdrop blur.

## Shapes

Pills (999px) for every control: buttons, chips, segmented toggles, tags. Circles (50%) for icon buttons, arrow buttons, and index ticks. Near-square corners (3–6px) only for text-field chips (kbd), popovers, and poster frames. Prints are sharp-cornered rectangles with thin black frames.

## Components

- **Header chrome** — fixed bar; paper pages get blurred paper + hairline, room surfaces get a black gradient (solid black bar in light theme). Logo, primary nav, view segmented control, search pill with ⌘K hint, theme toggle, Help popover, burger ≤900px. All interactive targets ≥44px tall (nav links ≥31px with padding, within the 24px AA floor).
- **Segmented control** — pill track, ink-filled active segment; inverted on room surfaces.
- **Print/poster** — canvas-generated 3:4 artwork per project: motif drawing, Anton title, primary metric in italic serif with its label, accent per project. Framed in 3D (room) or flat with soft shadow (lists/line/sheet).
- **Plaque** — canvas wall label under each room print (number, title, category, year); only the centred print's plaque is fully visible.
- **Project row** — editorial list row: number, thumb, title/sub, category/date meta, arrow; current gallery position highlighted (paper-deep fill + accent edge).
- **Line print** — poster hanging from the clothesline wire by a string, slight tilt that straightens on hover; caption below (index · track · title).
- **Project sheet** — full overlay: top bar (position, prev/next, close), poster left (sticky on desktop), summary/metrics/build-notes right; metric numerals in accent italic serif.
- **Search palette** — ⌘K overlay list with keyboard navigation; Esc closes.
- **Boot reveal** — first-visit full-screen title card that slides away (skipped under reduced motion / repeat visits).
- **Index ticks** — 13-dot position indicator under the room (desktop), clickable jumps.

## Do's and Don'ts

**Do**
- Keep every number traceable to a repo, eval report, or resume source; state limits beside results.
- Keep interactive text ≥11px and text contrast ≥4.5:1 in both themes, including over the moving room wall.
- Preserve the dark room in both themes; light theme changes the wall, not the ceiling/floor/header.
- Honour reduced motion, visible focus (including the room's inset outline), and keyboard operation end-to-end.
- Keep controls pill-shaped, targets ≥44px where primary, motion on transform/opacity/colour only (no layout-shifting hovers).

**Don't**
- Don't introduce Inter, gradients (especially purple-blue), glassmorphism, or nested cards.
- Don't add commerce patterns (cart, prices, wishlist, newsletter) or invent testimonials/metrics.
- Don't use licensed fonts or copied artwork; posters stay procedurally generated from project data.
- Don't shrink functional text below 11px or let dim text sit on unguaranteed backgrounds without a backing/shade.
- Don't break the content-follows-input gesture model or the numbering direction conventions verified in-browser.
