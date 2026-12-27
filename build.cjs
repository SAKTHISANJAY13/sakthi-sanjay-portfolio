// Generate complete, readable HTML so that content is available before JavaScript.
const fs = require("node:fs");
const vm = require("node:vm");
const context = {};
vm.runInNewContext(fs.readFileSync("site-content.js", "utf8"), context);
const { profile, projects, education, skills, signals } = context.SITE_CONTENT;
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const { links } = profile;

const nav = [
  ["top", "Home"],
  ["work", "Work"],
  ["about", "About"],
  ["toolkit", "Stack"],
  ["practice", "Coding"],
  ["background", "Experience"],
  ["contact", "Contact"],
];
const arrow = '<span aria-hidden="true">↗</span>';
const techSlugs = {
  "C++": "cplusplus",
  "Next.js": "nextjs",
  "Node.js": "nodejs",
  "Tailwind CSS": "tailwindcss",
  "Socket.IO": "socketio",
};
function techMark(name, eager = false) {
  const slug = techSlugs[name] || name.toLowerCase();
  if (!fs.existsSync("assets/tech/" + slug + ".svg")) return "";
  return `<img class="tech-mark" alt="" width="26" height="26" loading="${eager ? "eager" : "lazy"}" src="/assets/tech/${slug}.svg">`;
}
const stackGroups = [
  ["Programming languages", skills[0].value],
  ["Frontend", "React · Next.js · Tailwind CSS"],
  ["Backend", "Node.js · Express · REST · Socket.IO"],
  ["Databases", "MongoDB · PostgreSQL · MySQL · Redis"],
  ["Developer tools", "Git · GitHub"],
  ["Applied ML & geospatial", skills[3].value],
  ["Computer science", skills[4].value],
];
const plots = [
  '<g class="s0"><rect x="30" y="74" width="118" height="108" rx="5"/><path d="M30 97h118 M50 118h72 M50 135h45 M50 152h56"/><circle cx="42" cy="86" r="2"/></g><path class="wire" d="M148 128h80m65 0h47q14 0 14-16V83q0-12 14-12h20m-48 57q14 0 14 16v30q0 12 14 12h20"/><g class="s1"><path d="m256 91 35 18v39l-35 18-35-18v-39z M221 109l35 19 35-19m-35 19v38"/></g><g class="s2"><rect x="389" y="51" width="70" height="41" rx="3"/><rect x="389" y="166" width="70" height="41" rx="3"/><path d="M401 65h46m-46 12h30m-30 102h46m-46 13h30"/></g>',
  '<g class="s0"><path d="M24 48q54 12 68 58t44 63q27 15 45 52M22 72q42 15 54 49t39 62q23 12 31 31M16 99q25 7 35 37t43 63"/><path d="m149 51 32-18 32 18-32 18zm10 14 22 13 24-14"/></g><g class="s1"><path d="M185 134q10-19 34-15t33-16q13-10 26-3 6 13-12 23t-34 23q-23 15-47-12z"/><path d="M171 106v-9h16m88 47v11h-18"/></g><g class="s2"><path class="wire" d="m242 121 55-23 49 8 42-37 50 17"/><circle cx="346" cy="106" r="6"/><circle cx="388" cy="69" r="6"/><path d="m332 177 27-13-10 25z"/></g>',
];
function projectPanel(p, i) {
  if (p.id === "proofwork")
    return `<article class="project" id="proofwork"><div><h3>ProofWork</h3><p>${esc(p.lede)}</p></div><div>${p.stages.map((s) => `<details><summary>${esc(s.label)}</summary><p>${esc(s.detail)}</p></details>`).join("")}<a href="${esc(p.repo)}">GitHub ↗</a></div></article>`;

  return `<article class="project p${i}" id="${p.id}" data-stage="0">
    <div class="plate"><div class="plate-head mono"><span>${esc(p.diagram)}</span><span>SCHEMATIC</span></div>
    <svg class="diagram" viewBox="0 0 480 235" aria-label="${esc(p.diagram)}, illustrative diagram" role="img">${plots[p.id === "devcollab" ? 0 : 1]}</svg>
    <div class="stage-controls" role="group" aria-label="Inspect diagram stages">${p.stages.map(([name], j) => `<button type="button" data-step="${j}" aria-pressed="${j === 0}">${esc(name)}</button>`).join("")}</div>
    <p class="annotation" aria-live="polite">${esc(p.stages[0][1])}</p></div>
    <div class="project-text"><span class="mono">${esc(p.field)}</span><h3>${esc(p.name)}</h3><p>${esc(p.lede)}</p>
    <ul class="tags">${p.tags.map((t) => `<li>${techMark(t)}${esc(t)}</li>`).join("")}</ul>
    <details><summary>Engineering notes</summary><h4>The question</h4><p>${esc(p.question)}</p><h4>The implementation</h4><p>${esc(p.design)}</p></details>
    ${p.repo ? `<a class="line-link" href="${esc(p.repo)}">View repository ${arrow}</a>` : `<a class="line-link" href="${links.resume}" download>Project in résumé ↓</a>`}</div></article>`;
}

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>
  // Run before the browser resolves fragments or restores the previous scroll.
  history.scrollRestoration = "manual";
  function startAtHome() {
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  startAtHome();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) startAtHome();
  });
  window.addEventListener("hashchange", () => {
    if (!location.hash) startAtHome();
  });
</script>
<title>Sakthi Sanjay M — Software Engineer Portfolio</title><meta name="description" content="Explore Sakthi Sanjay’s engineering work in real-time collaboration, satellite image analysis and skill verification.">
<link rel="canonical" href="https://sakthi-sanjay-portfolio.vercel.app/"><meta property="og:type" content="website"><meta property="og:title" content="Sakthi Sanjay M · Software Developer"><meta property="og:description" content="Selected engineering projects, background and contact."><meta property="og:image" content="https://sakthi-sanjay-portfolio.vercel.app/assets/social.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/styles.css"><script src="/site-content.js" defer></script><script src="/assets/questions.js" defer></script><script src="/assets/guide.js" defer></script><script type="module" src="/assets/explorer.js"></script></head>

<body>
<dialog id="intro" aria-label="Launch Sakthi Sanjay’s portfolio">
<form class="launch-card" method="dialog">
<canvas width="384" height="384" aria-hidden="true"></canvas>
<div class="launch-copy">
<div class="terminal-lights" aria-hidden="true"><i></i><i></i><i></i></div>
<p>sakthi@sanjay ~ zsh</p>
<p># best with sound on</p>
<p class="launch-command">~ $ <span>npm run portfolio</span></p>
</div>
<div class="launch-bar"><span>Press <kbd>return ↵</kbd> to run</span><button id="launch" type="submit">Run ↵</button></div>
</form>
<div class="intro-sound" role="group" aria-label="Byte’s voice">
<span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/></svg>Sound</span>
<button type="button" aria-pressed="true">On</button>
<button type="button" aria-pressed="false">Off</button>
</div>
<button id="skip-intro" type="button">Skip intro</button>
</dialog>
<script>document.getElementById("intro").showModal();</script>
<a class="skip" href="#main">Skip to content</a>
<header><div class="bar">
<a class="brand" href="#top" aria-label="Sakthi Sanjay, home"><span class="portrait"><span class="exposure"><img src="/assets/portrait.webp" width="800" height="1000" alt=""></span></span><span>${esc(profile.name)}</span></a>
<button type="button" class="menu" aria-controls="navigation" aria-expanded="false">Menu</button>
<nav id="navigation" aria-label="Portfolio">${nav.map(([id, t], i) => `<a style="--i:${i}" href="#${id}">${t}</a>`).join("")}</nav>
<button type="button" class="voice" aria-label="Enable Byte’s voice" title="Enable Byte’s voice" aria-pressed="false">
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M3 9h4l5-4v14l-5-4H3z"/><path class="muted" d="m16 10 5 5m0-5-5 5"/><path class="audible" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>
</svg><span>Voice off</span></button>
<a class="resume" href="${links.resume}" download>Résumé <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 2v14m-6-6 6 6 6-6M4 15v6h16v-6"/></svg></a>
</div><i class="progress"></i></header>
<main id="main" tabindex="-1">
<section id="top" class="hero">
<div class="wrap stage">
<div class="hero-type">
<h1>Hey, I’m Sakthi.<br><span>I build <em>software.</em></span></h1>
<p class="lead">I’m a full-stack developer in Chennai. I build real-time workspaces, tools for hiring and systems that read satellite imagery.</p>
<form class="shell" aria-label="Portfolio terminal">
<div class="shell-title"><i aria-hidden="true"></i>sakthi@portfolio &nbsp;~&nbsp; zsh</div>
<div class="command"><label for="cmd">~ $</label><input type="text" id="cmd" aria-label="Command" value="open work" autocomplete="off" spellcheck="false" autocapitalize="off"><button type="submit">Run ↵</button></div>
<div class="response" aria-live="polite"></div>
</form>
<div class="actions"><a class="solid" href="#contact">Get in touch ${arrow}</a><a class="line-link" href="#work">View projects <span>↓</span></a></div>
</div>
<div class="companion">
<div class="byte-home"><div class="guide">
<button type="button" class="byte" aria-label="Ask Byte for a portfolio tip"><span class="head"><img src="/assets/byte.webp" width="900" height="900" alt="" fetchpriority="high">
<span class="display" aria-hidden="true">
<span class="gaze"><i class="eye"></i><i class="eye"></i></span>
<svg viewBox="0 0 100 100" class="mouth" aria-hidden="true"><path d="M44.5 71 Q50 76.5 55.5 71"/></svg>
<span class="voice-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
</span></span></button>
<span class="orbit" aria-hidden="true">${["react", "python", "mongodb", "typescript"].map((name) => techMark(name, true)).join("")}</span><p class="speech" aria-live="polite" aria-atomic="true"></p>
</div></div>
<div id="tip"><button type="button" id="follow"><span aria-hidden="true">▶</span> Follow Byte</button><button type="button" id="ask" aria-haspopup="dialog">Ask Byte ↗</button></div>
<span id="hero-caption" aria-live="polite">Drag me, or let me show you around.</span>
</div>
</div>
<div class="wrap deck">
<div class="social"><a href="${links.github}" aria-label="GitHub">${techMark("GitHub", true)}</a><a href="${links.linkedin}" aria-label="LinkedIn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9.5h3zM6.5 8.2a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 1 1 0 3.5ZM19 19h-3v-5c0-2.8-3.5-2.7-3.5 0v5h-3V9.5h2.9v1.3C14 8.1 19 8.5 19 13Z"/></svg></a></div>
<a class="scroll mono" href="#work"><i></i>Scroll to explore</a><div id="palette-picker"></div>
</div></section>
<section id="work"><div class="wrap section"><p class="over mono">02 / Projects</p><h2>Things I’ve <i>built.</i></h2>
<div id="project-explorer"><div class="project-index">${projects.map((p) => `<a href="#${p.id}">${p.name}</a>`).join("")}</div>${projects.map(projectPanel).join("")}</div></div></section>
<span id="approach"></span>
<section id="about" class="wrap section record"><div><p class="mono over">03 / About</p><h2>Behind the <br><i>code.</i></h2></div>
<div><p class="pull">I build software for teams and use machine learning to study satellite imagery.</p>
<p>${esc(profile.about[0].split(". ")[0])}.</p><p>My projects start with a question. How can a recruiter check a coding claim? How can a team see the same change at once? Where did an oil slick begin?</p><a class="line-link" href="#work">Explore the projects ↓</a></div></section>
<section id="toolkit" class="wrap section"><div><p class="mono over">04 / Skills</p><h2>My <i>toolkit.</i></h2><p class="tool-hint">${esc(context.SITE_CONTENT.guide.toolkit)}</p></div><div class="skills"><div class="skill-index">${stackGroups
  .map(
    ([label, values], i) =>
      `<div class="skill-row"><h3><span aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>${esc(label)}</h3><ul class="tech-grid">${values
        .split(" · ")
        .map((name) => `<li>${techMark(name)}${esc(name)}</li>`)
        .join("")}</ul></div>`,
  )
  .join("")}</div></div></section>
<span id="signals"></span><section id="practice" aria-labelledby="practice-title"><div class="wrap section">
<div class="score-head"><div><p class="mono over">05 / Competitive programming</p><h2 id="practice-title">Problem <i>solving.</i></h2></div>
<div class="score-switch" role="group" aria-label="Show coding statistics" hidden>
<button type="button" aria-pressed="true">Milestones</button>
<button type="button" aria-pressed="false">Peak ratings</button>
</div></div>
<div class="stats">
${signals
  .slice(0, 2)
  .map(
    (s) => `<div class="score">
<a href="${links[s.urlKey]}">${s.platform} ${arrow}</a>
<button type="button" class="score-read" aria-label="Ask Byte about ${s.platform}" aria-describedby="${s.urlKey}-facts" disabled>
<strong><span data-count="${s.count}">${s.count}</span><sup>${s.suffix}</sup></strong>
<span class="score-label">${s.milestone}</span>
</button>
<span class="score-facts" id="${s.urlKey}-facts">${s.count}${s.suffix} ${s.milestone} · Peak rating ${s.peak}</span>
</div>`,
  )
  .join("")}
</div>
<div class="score-track" aria-hidden="true"><i></i><i></i></div>
<p class="score-tip" aria-live="polite"></p>
</div></section>
<span id="about-details"></span><section class="tint" id="background"><div class="wrap section record"><div><p class="mono over">06 / Experience</p><h2>My <i>journey.</i></h2></div><div>${education.map((e) => `<div class="entry"><span class="mono">${esc(e.label)}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.detail)}</p>${e.note ? `<small>${esc(e.note)}</small>` : ""}</div></div>`).join("")}<div class="entry"><span class="mono">Certifications</span><p>${esc(signals[2].detail)}<br>${esc(signals[2].note)}</p></div></div></div></section>

<section id="contact"><div class="wrap section"><p class="mono over">07 / Contact</p><h2>Let’s build <br><i>something.</i></h2><div class="actions"><a class="solid" href="${links.linkedin}">Connect on LinkedIn ${arrow}</a><a class="line-link" href="${links.github}">GitHub ${arrow}</a></div></div></section></main>
<footer class="wrap"><span>© ${new Date().getFullYear()} Sakthi Sanjay M</span><a href="#top">Back to top ↑</a></footer>
<div class="comet" aria-hidden="true"></div>
<aside id="tour" aria-label="Guided tour" hidden>
<div class="tour-info" aria-live="polite"><strong></strong><span></span></div>
<div class="tour-controls">
<button type="button" id="pause">Pause</button>
<button type="button" id="next-stop">Skip →</button>
<button type="button" id="tour-audio">Mute</button>
<button type="button" id="exit-tour">Exit</button>
</div></aside>
<dialog id="chat" aria-labelledby="chat-title">
<div class="chat-head"><img width="52" height="52" src="/assets/byte.webp" alt=""><strong id="chat-title">Ask Byte</strong><button type="button" id="chat-audio">Mute</button><button type="button" id="chat-close" aria-label="Close chat">×</button></div>
<div id="conversation" role="log" aria-label="Conversation with Byte" tabindex="0"><p>Hey, I’m Byte! Ask me about Sakthi, his projects or the tools he uses.</p></div>
<button type="button" id="section-replay" hidden>↻ Section introduction</button><div id="prompts"></div>
<form id="ask-form"><input type="text" id="question" aria-label="Ask about Sakthi" placeholder="Ask about Sakthi…" maxlength="240" autocomplete="off" required><button type="submit" aria-label="Send question">↑</button></form>
<small>Answers from Sakthi’s portfolio · Questions stay on this device</small>
</dialog>
<div class="cursor" aria-hidden="true"></div></body></html>`;
fs.writeFileSync("index.html", html);
