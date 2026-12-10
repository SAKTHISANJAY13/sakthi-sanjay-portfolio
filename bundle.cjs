const fs = require("node:fs");
require("esbuild").buildSync({
  entryPoints: ["components.jsx"],
  bundle: true,
  minify: true,
  format: "esm",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "assets/explorer.js",
  legalComments: "eof",
});
fs.mkdirSync("dist", { recursive: true });
for (const file of [
  "index.html",
  "styles.css",
  "site-content.js",
  "script.js",
  "assets",
])
  fs.cpSync(file, "dist/" + file, { recursive: true });
