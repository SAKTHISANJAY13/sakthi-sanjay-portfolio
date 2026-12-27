const select = (selector) => document.querySelector(selector);
const motion = matchMedia("(prefers-reduced-motion:no-preference)");
const hero = select(".hero");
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
const links = [...document.querySelectorAll("nav a")];
const chapters = links.map((link) => select(link.getAttribute("href")));
const progress = select(".progress");
const bot = select(".byte");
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
  if (scrollY < hero.offsetHeight) {
    bot.style.setProperty(
      "--lift",
      motion.matches ? Math.min(scrollY * 0.1, 50) + "px" : "0px",
    );
  }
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
const commands = new Map(
  links.map((link) => [
    link.getAttribute("href").slice(1),
    link.getAttribute("href"),
  ]),
);
for (const project of SITE_CONTENT.projects)
  commands.set(project.id, "#" + project.id);
commands.set("skills", "#toolkit");
commands.set("coding", "#practice");
commands.set("experience", "#background");
commands.set("home", "#top");
const shell = select(".shell");
const field = select("#cmd");
const response = select(".response");
const tips = [
  "Type origin for a satellite walkthrough.",
  "Try coding for my contest ratings.",
  "Type proofwork to follow a submission.",
  "Try skills to search my stack.",
  "Type help to see all commands.",
];
let tipIndex = 0;
bot.onclick = () => {
  select("#tip").textContent = tips[tipIndex];
  tipIndex = (tipIndex + 1) % tips.length;
  if (motion.matches)
    bot.animate(
      [
        { rotate: "0deg" },
        { rotate: "10deg" },
        { rotate: "-8deg" },
        { rotate: "0deg" },
      ],
      { duration: 520 },
    );
};
field.onfocus = () => field.select();
shell.onsubmit = (event) => {
  event.preventDefault();
  const name = field.value
    .trim()
    .toLowerCase()
    .replace(/^open\s+/, "");
  const target = commands.get(name);
  if (!target) {
    response.textContent =
      name === "help"
        ? "Try work, proofwork, devcollab, origin, about, skills, coding, experience or contact."
        : "Unknown command. Type help to see the options.";
    field.select();
    return;
  }
  response.textContent = "";
  field.blur();
  location.hash = target;
  const project = SITE_CONTENT.projects.some((p) => p.id === name);
  const section = select(project ? "#work" : target);
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView();
};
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
      hero.style.setProperty("--x", (x / innerWidth - 0.5) * 32 + "deg");
      hero.style.setProperty("--y", (y / innerHeight - 0.5) * -20 + "deg");
    }
  },
  { passive: true },
);
document.documentElement.onpointerleave = () =>
  document.body.classList.remove("tracking");
