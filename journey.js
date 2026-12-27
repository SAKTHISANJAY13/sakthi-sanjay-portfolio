import { gsap } from "gsap";
import { MotionPathPlugin as Path } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(Path, ScrollTrigger);

// Cross the page between chapters, then hover in the outer margin while reading.
const arc = Path.getRawPath("M0,0 C0,0.65 0.18,1 0.5,1 C0.82,1 1,0.65 1,0");
Path.cacheRawPathMeasurements(arc);
export function route(chapters, index, small, animated) {
  const right = [true, false, true, false, true, false, true];
  const margin = small ? 31 : Math.min(innerWidth * 0.04, 88);
  const side = (i) => (right[i] ? innerWidth - margin : margin);
  const next = chapters[index + 1];
  const phase = next
    ? gsap.utils.clamp(
        0,
        1,
        (innerHeight * 0.79 - next.getBoundingClientRect().top) /
          (innerHeight * 0.37),
      )
    : 0;
  const travel = animated ? phase * phase * (3 - 2 * phase) : 0;
  const path = Path.getPositionOnPath(arc, travel);
  const x = gsap.utils.interpolate(side(index), side(index + 1), path.x);
  const progress = gsap.utils.clamp(
    0,
    1,
    (100 - chapters[index].getBoundingClientRect().top) /
      chapters[index].offsetHeight,
  );
  const base = small
    ? innerHeight - 104
    : innerHeight *
      (0.36 + 0.3 * (index === 5 ? progress : Math.sin(Math.PI * progress)));
  const y = gsap.utils.interpolate(
    base,
    small ? innerHeight - 188 : Math.max(125, innerHeight * 0.18),
    path.y,
  );
  return { x, y, travelling: phase > 0 && animated };
}

export function animateByte({ guide, bot, home, motion }) {
  const trail = document.querySelector(".comet");
  let lastX, lastY, drag, wakeTimer, releaseTimer;
  const turn = gsap.quickTo(guide, "--bank", {
    duration: 0.24,
    ease: "power2.out",
  });
  const rest = () => {
    turn(0);
  };
  const reset = gsap.delayedCall(0.13, rest).pause();
  const dots = Array.from({ length: 8 }, () =>
    trail.appendChild(document.createElement("i")),
  );
  const follow = dots.map((dot, i) =>
    ["x", "y"].map((axis) =>
      gsap.quickTo(dot, axis, {
        duration: 0.12 + 0.05 * i,
        ease: "power2.out",
      }),
    ),
  );
  function paint(x, y) {
    if (!motion.matches) return;
    if (lastX !== undefined) {
      const dx = x - lastX,
        dy = y - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 1) {
        turn(gsap.utils.clamp(-18, 18, dx * 0.65 + dy * 0.3));
        reset.restart(true);
        gsap.fromTo(
          dots,
          { opacity: 0.6 },
          { opacity: 0, overwrite: "auto", duration: 0.55 },
        );
      }
    }
    follow.forEach(([moveX, moveY], i) => {
      if (lastX === undefined) gsap.set(dots[i], { x, y });
      moveX(x);
      moveY(y);
    });
    lastX = x;
    lastY = y;
  }
  function awaken() {
    if (bot.classList.contains("sleepy")) {
      bot.classList.remove("sleepy");
      if (motion.matches)
        gsap.fromTo(
          home.querySelector(".head"),
          { scale: 0.9 },
          { scale: 1, ease: "back.out(4)", duration: 0.48 },
        );
    }
    clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => {
      if (
        !bot.classList.contains("talking") &&
        !document.body.classList.contains("touring") &&
        !document.querySelector("dialog[open]")
      )
        bot.classList.add("sleepy");
      else awaken();
    }, 30000);
  }
  for (const name of ["pointermove", "scroll", "keydown", "pointerdown"])
    addEventListener(name, awaken, { passive: true });
  awaken();
  bot.querySelector("img").draggable = false;
  bot.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    clearTimeout(releaseTimer);
    const rect = guide.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: rect.left,
      top: rect.top,
      size: rect.width,
    };
    bot.setPointerCapture(e.pointerId);
  });
  bot.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 7) return;
    drag.moved = true;
    const left = gsap.utils.clamp(0, innerWidth - drag.size, drag.left + dx);
    const top = gsap.utils.clamp(0, innerHeight - drag.size, drag.top + dy);
    guide.classList.add("held");
    guide.style.translate = left - drag.left + "px " + (top - drag.top) + "px";
    paint(left + drag.size / 2, top + drag.size / 2);
  });
  bot.addEventListener("lostpointercapture", () => {
    if (drag?.moved) {
      guide.classList.remove("held");
      guide.style.translate = "0px 0px";
      bot.dataset.dragged = "yes";
      releaseTimer = setTimeout(() => delete bot.dataset.dragged, 300);
      paint(drag.left + drag.size / 2, drag.top + drag.size / 2);
    }
    drag = null;
  });
  gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
    const arrive = () =>
      gsap.from(home.querySelector(".head"), {
        motionPath: { path: "M0,0 C-50,70 210,80 160,-170" },
        scale: 0.36,
        opacity: 0,
        duration: 1.15,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    const intro = document.querySelector("dialog");
    if (intro.open) intro.addEventListener("close", arrive, { once: true });
    else if (scrollY < 20 && !location.hash) arrive();
    ScrollTrigger.create({
      trigger: "#practice",
      start: "top 55%",
      onEnter: () =>
        gsap.fromTo(
          home.querySelector(".head"),
          { scale: 1 },
          { scale: 1.18, repeat: 3, yoyo: true, duration: 0.25 },
        ),
    });
    ScrollTrigger.create({
      trigger: "#background",
      start: "top center",
      end: "bottom center",
      onUpdate: (self) =>
        document
          .getElementById("background")
          .style.setProperty("--timeline", String(self.progress)),
    });
    gsap.fromTo(
      home.querySelector(".head"),
      { rotation: -10 },
      {
        rotation: 12,
        immediateRender: false,
        repeat: 3,
        yoyo: true,
        duration: 0.29,
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#contact",
          start: "top 70%",
          toggleActions: "restart none restart none",
        },
      },
    );
  });
  return paint;
}
