const select = (selector) => document.querySelector(selector);
const motion = matchMedia("(prefers-reduced-motion:no-preference)");
const hero = select(".hero");
const opening = select("#opening");
function introduce() {
  if (!motion.matches || location.hash || !opening.showModal) return;
  try {
    if (sessionStorage.getItem("seenIntro")) return;
    sessionStorage.setItem("seenIntro", "1");
  } catch {
    return;
  }
  opening.showModal();
  opening.querySelector("button").onclick = () => opening.close();
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const ready = Promise.allSettled([
    select(".portrait img").decode(),
    document.fonts.ready,
    delay(1250),
  ]);
  Promise.race([ready, delay(1850)]).then(() => {
    if (!opening.open) return;
    opening.classList.add("leaving");
    setTimeout(() => opening.close(), 550);
  });
}
introduce();
const menu = select(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
  for (const node of document.querySelectorAll("main,footer,.brand,.resume"))
    node.toggleAttribute("inert", open);
}
menu.onclick = () => toggleMenu(menu.getAttribute("aria-expanded") === "false");
select("nav").onclick = () => toggleMenu(false);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width:850px)").onchange = () => toggleMenu(false);
const links = [...document.querySelectorAll("nav a")];
const chapters = links.map((link) => select(link.getAttribute("href")));
const progress = select(".progress");
const portrait = select(".portrait");
let active = -1;
function track() {
  document.body.classList.remove("tracking");
  const chapter = chapters.findLastIndex(
    (el) => el.getBoundingClientRect().top <= innerHeight * 0.42,
  );
  if (active !== chapter) {
    active = chapter;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  select("header").classList.toggle("scrolled", scrollY > 40);
  progress.style.transform =
    "scaleX(" +
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    ")";
  if (scrollY < hero.offsetHeight)
    portrait.style.setProperty(
      "--zoom",
      motion.matches ? 1 + (scrollY / innerHeight) * 0.13 : 1,
    );
}
addEventListener("scroll", track, { passive: true });
addEventListener("resize", track);
track();
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!motion.matches) continue;
      target.classList.add("reveal");
      const count = target.getAttribute("data-count");
      if (count) {
        const start = performance.now();
        function tick(now) {
          const t = Math.min(1, (now - start) / 950);
          target.textContent = String(
            Math.round(Number(count) * (1 - (1 - t) ** 3)),
          );
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    }
  },
  { threshold: 0.08 },
);
document
  .querySelectorAll("h2,.entry,.pull,[data-count],.actions")
  .forEach((el) => observer.observe(el));
const canvas = select("canvas");
canvas.width = 1600;
canvas.height = 1000;
const ctx = canvas.getContext("2d");
for (let i = 0; i < 29000; i++) {
  ctx.fillStyle = i < 28000 ? "#fff1" : "#ffffff68";
  ctx.fillRect(
    Math.random() * 1600,
    Math.random() * 1000,
    Math.random() * 1.6,
    1,
  );
}
const paths = Array.from({ length: 48 }, (_, i) => {
  const shift = i * 3;
  return (
    '<path opacity="' +
    (0.13 + i * 0.007) +
    '" d="M0 ' +
    (270 + shift) +
    " C300 " +
    (20 + shift * 3) +
    " 490 " +
    (600 - shift * 2) +
    " 805 " +
    (280 + shift * 0.35) +
    " S1140 " +
    (110 - shift) +
    " 1350 " +
    (130 + shift) +
    '"/>'
  );
});
select(".wave").innerHTML =
  '<svg viewBox="0 0 1350 500" preserveAspectRatio="none" stroke="currentColor" stroke-width=".9" fill="none">' +
  paths.join("") +
  "</svg>";
const cursor = select(".cursor");
const precise = matchMedia("(pointer:fine)");
let magnet;
addEventListener(
  "pointermove",
  (event) => {
    if (!motion.matches || !precise.matches || event.pointerType !== "mouse")
      return;
    const { clientX: x, clientY: y, target } = event;
    if (!(target instanceof Element)) return;
    document.body.classList.toggle(
      "tracking",
      !target.closest("input,p,textarea"),
    );
    cursor.style.transform = "translate(" + x + "px," + y + "px)";
    const control = target.closest("button,a,summary");
    const label = control
      ? control.matches(".project-index a")
        ? "VIEW"
        : control.matches("button")
          ? "EXPLORE"
          : "OPEN"
      : "";
    if (cursor.textContent !== label) cursor.textContent = label;
    if (magnet) magnet.classList.remove("magnet");
    magnet = target.closest(".solid,.resume,.social a");
    if (magnet instanceof HTMLElement) {
      const bounds = magnet.getBoundingClientRect();
      magnet.style.setProperty(
        "--mx",
        (x - bounds.left - bounds.width / 2) * 0.09 + "px",
      );
      magnet.style.setProperty(
        "--my",
        (y - bounds.top - bounds.height / 2) * 0.15 + "px",
      );
      magnet.classList.add("magnet");
    }
    if (scrollY < hero.offsetHeight) {
      hero.style.setProperty("--x", (x / innerWidth - 0.5) * 22 + "px");
      hero.style.setProperty("--y", (y / innerHeight - 0.5) * 16 + "px");
    }
  },
  { passive: true },
);
document.documentElement.onpointerleave = () =>
  document.body.classList.remove("tracking");
