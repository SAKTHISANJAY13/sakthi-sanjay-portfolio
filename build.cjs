// Generate complete, readable HTML so that content is available before JavaScript.
const fs = require("node:fs");
const vm = require("node:vm");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync("site-content.js", "utf8"), context);
const { profile, projects, education, skills, signals } =
  context.window.SITE_CONTENT;
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const { links } = profile;
const { featured } = context.window.SITE_CONTENT;
const nav = [
  ["proofwork", "Featured"], ["work", "Work"],
  ["about", "About"],
  ["background", "Experience"],
  ["toolkit", "Stack"],
  ["contact", "Contact"],
];
const arrow = '<span aria-hidden="true">↗</span>';
const techSlugs = {"C++":"cplusplus","Next.js":"nextjs","Node.js":"nodejs","Tailwind CSS":"tailwindcss","Socket.IO":"socketio"};
function techMark(name, eager = false) {
  const slug = techSlugs[name] || name.toLowerCase();
  if (!fs.existsSync("assets/tech/" + slug + ".svg")) return "";
  return `<img class="tech-mark" alt="" width="26" height="26" loading="${eager?"eager":"lazy"}" src="/assets/tech/${slug}.svg">`;
}
const stackGroups = [
  ["Programming languages",skills[0].value],["Frontend","React · Next.js · Tailwind CSS"],
  ["Backend","Node.js · Express · REST · Socket.IO"],["Databases","MongoDB · PostgreSQL · MySQL · Redis"],
  ["Developer tools","Git · GitHub"],["Applied ML & geospatial",skills[3].value],["Computer science",skills[4].value]
];
const plots = [
  '<g class="s0"><rect x="30" y="74" width="118" height="108" rx="5"/><path d="M30 97h118 M50 118h72 M50 135h45 M50 152h56"/><circle cx="42" cy="86" r="2"/></g><path class="wire" d="M148 128h80m65 0h47q14 0 14-16V83q0-12 14-12h20m-48 57q14 0 14 16v30q0 12 14 12h20"/><g class="s1"><path d="m256 91 35 18v39l-35 18-35-18v-39z M221 109l35 19 35-19m-35 19v38"/></g><g class="s2"><rect x="389" y="51" width="70" height="41" rx="3"/><rect x="389" y="166" width="70" height="41" rx="3"/><path d="M401 65h46m-46 12h30m-30 102h46m-46 13h30"/></g>',
  '<g class="s0"><path d="M24 48q54 12 68 58t44 63q27 15 45 52M22 72q42 15 54 49t39 62q23 12 31 31M16 99q25 7 35 37t43 63"/><path d="m149 51 32-18 32 18-32 18zm10 14 22 13 24-14"/></g><g class="s1"><path d="M185 134q10-19 34-15t33-16q13-10 26-3 6 13-12 23t-34 23q-23 15-47-12z"/><path d="M171 106v-9h16m88 47v11h-18"/></g><g class="s2"><path class="wire" d="m242 121 55-23 49 8 42-37 50 17"/><circle cx="346" cy="106" r="6"/><circle cx="388" cy="69" r="6"/><path d="m332 177 27-13-10 25z"/></g>',
  '<g class="s0"><path d="M34 69h85m-95 17h64m-39 17h76m-92 17h62m-67 17h81m-63 17h80m-91 17h52"/></g><path class="wire" d="M134 119h44m91 0h49"/><g class="s1"><path d="M183 70h83l-28 43v51l-28 14v-65z"/><path d="M198 87h55"/></g><g class="s2"><path d="m375 80-37 46m37-46 38 46m-75 0-21 38m21-38 24 38m51-38 26 38"/><circle cx="375" cy="76" r="12"/><circle cx="338" cy="126" r="11"/><circle cx="413" cy="126" r="11"/><circle cx="314" cy="169" r="9"/><circle cx="365" cy="169" r="9"/><circle cx="443" cy="169" r="9"/></g>',
];
function projectPanel(p, i) {
  return `<article class="project p${i}" id="${p.id}" data-stage="0">
    <div class="plate"><div class="plate-head mono"><span>${esc(p.diagram)}</span><span>SCHEMATIC</span></div>
    <svg class="diagram" viewBox="0 0 480 235" aria-label="${esc(p.diagram)}, illustrative diagram" role="img">${plots[i]}</svg>
    <div class="stage-controls" aria-label="Inspect diagram stages">${p.stages.map(([name], j) => `<button type="button" data-step="${j}" aria-pressed="${j === 0}">${esc(name)}</button>`).join("")}</div>
    <p class="annotation" aria-live="polite">${esc(p.stages[0][1])}</p></div>
    <div class="project-text"><span class="mono">${esc(p.field)}</span><h3>${esc(p.name)}</h3><p>${esc(p.lede)}</p>
    <ul class="tags">${p.tags.map((t) => `<li>${techMark(t)}${esc(t)}</li>`).join("")}</ul>
    <details><summary>Engineering notes</summary><h4>The question</h4><p>${esc(p.question)}</p><h4>The implementation</h4><p>${esc(p.design)}</p></details>
    ${p.repo ? `<a class="line-link" href="${esc(p.repo)}">View repository ${arrow}</a>` : `<a class="line-link" href="${links.resume}" download>Project in résumé ↓</a>`}</div></article>`;
}
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sakthi Sanjay M — Software Engineer Portfolio</title><meta name="description" content="Explore Sakthi Sanjay’s engineering work in real-time collaboration, satellite image analysis and streaming data systems.">
<link rel="canonical" href="https://sakthi-sanjay-portfolio.vercel.app/"><meta property="og:type" content="website"><meta property="og:title" content="Sakthi Sanjay M · Software Developer"><meta property="og:description" content="Selected engineering projects, background and contact."><meta property="og:image" content="https://sakthi-sanjay-portfolio.vercel.app/assets/social.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/styles.css"><script src="/site-content.js" defer></script><script src="/script.js" defer></script><script type="module" src="/assets/explorer.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar"><a class="brand" href="#top" aria-label="Sakthi Sanjay, home"><b>ss<span>.</span></b> Sakthi Sanjay</a><button class="menu" aria-controls="navigation" aria-expanded="false">Menu</button><nav id="navigation" aria-label="Portfolio">${nav.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</nav><a class="resume" href="${links.resume}" download>Résumé ↓</a></div><i class="progress"></i></header>
<main id="main"><section id="top" class="hero wrap"><div class="hero-type"><p class="mono over"><i></i> Software developer · Chennai, India</p><h1>Sakthi<br><em>Sanjay</em><span>.</span></h1><p class="intro">I build collaborative software and data systems, from live workspaces to satellite image analysis.</p><div class="actions"><a class="solid" href="#proofwork">Explore ProofWork ↓</a><a class="hero-contact" href="#contact">Contact me</a></div><div class="social-row"><a href="${links.github}">GitHub ↗</a><a href="${links.linkedin}">LinkedIn ↗</a><a href="${links.resume}" download>Download résumé ↓</a></div></div>
<figure class="portrait"><div class="exposure"><div class="traces"></div><img src="/assets/portrait.webp" width="800" height="1000" alt="Portrait of Sakthi Sanjay" fetchpriority="high">${["React","TypeScript","Python","Redis"].map((name,i)=>`<span class="float-mark mark-${i}" title="${name}">${techMark(name,true)}</span>`).join("")}</div><figcaption><span>${esc(profile.name)}</span><span>${esc(profile.location)}</span></figcaption></figure></section>
<section id="proofwork" class="flagship"><div class="wrap feature-layout"><div class="feature-story"><p class="mono over">Featured project</p><h2>Proof<em>Work.</em></h2><p class="feature-lede">${esc(featured.summary)}</p><ul class="tags">${featured.tags.map(t=>`<li>${techMark(t)}${esc(t)}</li>`).join("")}</ul><details><summary>Inside the architecture</summary><p>A React frontend and Express API share submission and evidence records with a separate background worker. Keeping grading off the request path lets a queued submission recover independently.</p></details><div class="source-actions"><a class="line-link" href="${esc(featured.repo)}">GitHub · access required ↗</a><a class="line-link" href="${links.linkedin}">Request a demo ↗</a></div></div><div id="proof-study"><h3>From submission to discovery</h3>${featured.stages.map(s=>`<p><strong>${esc(s.label)}</strong> · ${esc(s.detail)}</p>`).join("")}</div></div></section>
<section id="work" class="work dark"><div class="wrap section"><div class="section-head"><h2>More <em>work.</em></h2><p>Choose a project to explore its architecture.</p></div><div id="project-explorer"><div class="project-index" aria-label="Choose a project">${projects.map((p) => `<a href="#${p.id}">${esc(p.name)}</a>`).join("")}</div>${projects.map(projectPanel).join("")}</div></div></section>
<span id="approach"></span><section id="about" class="wrap section essay"><div><p class="mono over">Engineering approach</p><h2>How I <em>build.</em></h2></div><div><p class="pull">I like building products that make complicated work feel clear.</p><p>I’m studying Computer Science and Business Systems at Chennai Institute of Technology. Across my projects, I keep coming back to two questions. Where does the data go, and what decision does it help someone make?</p><a class="line-link" href="#background">My background ↓</a></div></section>
<span id="about-details"></span><section class="tint" id="background"><div class="wrap section record"><div><p class="mono over">Education &amp; experience</p><h2>The <em>record.</em></h2></div><div>${education.map((e) => `<div class="entry"><span class="mono">${esc(e.label)}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.detail)}</p>${e.note ? `<small>${esc(e.note)}</small>` : ""}</div></div>`).join("")}<div class="entry"><span class="mono">Certifications</span><p>${esc(signals[2].detail)}<br>${esc(signals[2].note)}</p></div></div></div></section>
<section id="toolkit" class="wrap section record"><div><p class="mono over">Technical skills</p><h2>The <em>toolkit.</em></h2></div><div class="skills">${stackGroups.map(([label,values],i)=>`<details ${i<3?"open":""}><summary>${esc(label)}</summary><ul class="tech-grid">${values.split(" · ").map(name=>`<li>${techMark(name)}${esc(name)}</li>`).join("")}</ul></details>`).join("")}</div></section>
<span id="signals"></span><section class="dark" id="practice"><div class="wrap section"><div class="section-head"><h2>In <em>practice.</em></h2><p>Competitive programming · résumé figures</p></div><div class="stats">${signals
  .slice(0, 2)
  .map(
    (s, i) =>
      `<a href="${links[s.urlKey]}"><span class="mono">${i ? "CodeChef" : "LeetCode"} ${arrow}</span><strong><span data-count="${i ? 2 : 750}">${i ? 2 : 750}</span>${i ? "★" : "+"}</strong><b>${i ? "Division 3" : "Problems solved"}</b><p>${esc(s.detail.split(" · ").pop())}</p></a>`,
  )
  .join("")}</div></div></section>
<section id="contact" class="wrap section contact"><p class="mono over">Contact</p><h2>Let’s <em>talk.</em></h2><a class="solid" href="${links.linkedin}">Connect on LinkedIn ${arrow}</a><a class="line-link" href="${links.github}">GitHub ${arrow}</a></section></main><footer class="wrap"><span>© ${new Date().getFullYear()} Sakthi Sanjay M</span><a href="#work">Work</a><a href="${links.github}">GitHub</a><a href="${links.linkedin}">LinkedIn</a><a href="#top">Back to top ↑</a></footer></body></html>`;
fs.writeFileSync("index.html", html);
