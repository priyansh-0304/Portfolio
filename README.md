# Priyansh Arora — Portfolio

A gallery-style portfolio: an exhibition room of generated project posters, an
editorial list view, a draggable "clothesline" of work, and project sheets.

Built with React, Vite, Three.js and GSAP. Content lives in `src/data/data.js`.

## Run

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Structure

- `src/data/data.js` — profile, tracks, projects, skills, method, contacts
- `src/three/GalleryRoom.jsx` — the exhibition room (curved wall, spotlights, prints)
- `src/lib/artwork.js` — deterministic canvas posters for every project
- `src/views/` — Index, Work, Info, Contact, Project sheet
- `src/styles/` — tokens, chrome, room, list, work, sheet, boot

## Deploy

`npm run build` writes a self-contained `dist/` (relative asset paths), so it can
be served from a domain root or any subfolder. The site is hash-routed
(`#/work`, `#/p/docmind`), so no server rewrites are needed.
