# Sakthi Sanjay — Portfolio

A static portfolio with project diagrams, expandable case studies and a responsive chapter navigation. Production serves HTML, CSS, JavaScript and local assets directly.

## Edit and preview

Update facts, project stages, skills and links in `site-content.js`. Run `npm ci` and `npm run build` to regenerate `index.html`. Layout markup and the diagram artwork live in `build.cjs`, visual styling in `styles.css`, and interactive behavior in `script.js`. The generated page includes every case study for visitors without JavaScript.

Start `python3 -m http.server 4173` and open http://localhost:4173. Commit both the source change and regenerated HTML. Push to the connected main branch for Vercel deployment.

The hero uses `assets/portrait.webp`. The social preview uses `assets/social.jpg`. The download uses the supplied PDF at `assets/sakthi-sanjay-resume.pdf`.

The project explorer, diagram player and stack search are React components in `components.jsx`. The build bundles React locally with esbuild and writes the deployable site to `dist/`.
