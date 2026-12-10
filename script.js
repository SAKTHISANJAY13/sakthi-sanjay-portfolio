document.documentElement.classList.add("js");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const menu = document.querySelector(".menu");
const nav = document.querySelector("header nav");
function setMenu(open) {
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
const navItems = [...nav.querySelectorAll("a")].map((link) => [
  link,
  document.querySelector(link.hash),
]);
const progress = document.querySelector(".progress");
let frame = 0;
function track() {
  const range = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty(
    "--read",
    Math.min(1, scrollY / Math.max(1, range)),
  );
  const reached = navItems.filter(
    ([, section]) => section.getBoundingClientRect().top <= innerHeight * 0.35,
  );
  const active = scrollY >= range - 2 ? navItems.at(-1) : reached.at(-1);
  for (const pair of navItems) {
    if (pair === active) pair[0].setAttribute("aria-current", "location");
    else pair[0].removeAttribute("aria-current");
  }
  frame = 0;
}
function queueTrack() {
  if (!frame) frame = requestAnimationFrame(track);
}
addEventListener("scroll", queueTrack, { passive: true });
addEventListener("resize", queueTrack);
new ResizeObserver(queueTrack).observe(document.body);
track();
const photo = document.querySelector(".exposure");
photo.addEventListener("pointermove", (event) => {
  if (!motion.matches || event.pointerType !== "mouse") return;
  const rect = photo.getBoundingClientRect();
  photo.style.setProperty(
    "--x",
    ((event.clientX - rect.left) / rect.width - 0.5) * 12 + "px",
  );
  photo.style.setProperty(
    "--y",
    ((event.clientY - rect.top) / rect.height - 0.5) * 9 + "px",
  );
});
photo.addEventListener("pointerleave", () => {
  photo.style.removeProperty("--x");
  photo.style.removeProperty("--y");
});
if ("IntersectionObserver" in window && motion.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.add("in-view");
        if (!target.dataset.count) continue;
        const total = Number(target.dataset.count);
        target.parentElement.setAttribute(
          "aria-label",
          target.parentElement.textContent,
        );
        const start = performance.now();
        function count(now) {
          const t = motion.matches ? Math.min(1, (now - start) / 550) : 1;
          target.textContent = Math.round(total * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
      }
    },
    { threshold: 0.16 },
  );
  document
    .querySelectorAll(".section-head,.entry,.essay h2,[data-count]")
    .forEach((el) => observer.observe(el));
}
