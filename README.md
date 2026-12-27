# Sakthi Sanjay — Portfolio

A static portfolio with project diagrams, expandable case studies and a responsive chapter navigation. Production serves HTML, CSS, JavaScript and local assets directly.

## Edit and preview

Update facts, project stages, skills and links in `site-content.js`. Run `npm ci` and `npm run build` to regenerate `index.html`. Layout markup and the diagram artwork live in `build.cjs`, visual styling in `styles.css`, and interactive behavior in `script.js`. The generated page includes every case study for visitors without JavaScript.

Start `python3 -m http.server 4173` and open http://localhost:4173. Commit both the source change and regenerated HTML. Push to the connected main branch for Vercel deployment.

The hero uses `assets/portrait.webp`. The social preview uses `assets/social.jpg`. The download uses the supplied PDF at `assets/sakthi-sanjay-resume.pdf`.

The project explorer, diagram player and stack search are React components in `components.jsx`. The build bundles React locally with esbuild and writes the deployable site to `dist/`.

## Byte

The Follow Byte tour uses the stops in `script.js`. Each stop pairs a destination with recorded audio under `assets/voice/` and a caption in `site-content.js`. Keep the audio and text together when updating a stop. Edit the flight path and drag behavior in `journey.js`. Rebuild and commit `assets/guide.js` with the source changes.

Ask Byte matches questions in the browser using `assets/questions.js`. Run `node .github/qa/questions.cjs` to check question matching and audio availability. The browser checks cover dragging, section navigation, the tour, and audio controls.
