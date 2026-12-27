import { startIntro } from "./intro.js";
import { animateByte, route } from "./journey.js";
const select = (selector) => document.querySelector(selector);
const motion = matchMedia("(prefers-reduced-motion:no-preference)");

const intro = select("#intro");
const menu = select(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
  for (const node of document.querySelectorAll(
    "main,footer,.brand,.resume,.voice",
  ))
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
const home = select(".byte-home");
const guide = select(".guide");
const speech = select(".speech");
const hint = select(".tool-hint");
new MutationObserver(() => {
  hint.textContent =
    speech.classList.contains("speaking") && guide.dataset.scene === "toolkit"
      ? speech.textContent
      : SITE_CONTENT.guide.toolkit;
}).observe(speech, { attributes: true, childList: true });
const compact = matchMedia("(max-width:1050px)");
let active = -1;
let speechTimer;
let docked = false;
let centerX = 0;
let centerY = 0;
let pointer = null;

const voice = select(".voice");
const player = new Audio();
player.preload = "none";
document.body.append(player);
const tip = select("#hero-caption");
const tour = select("#tour");
let stopIndex = -1,
  paused = false,
  advanceTimer,
  demoTimer,
  navigationTimer,
  navigating = false;
const paint = animateByte({ guide, bot, home, motion });
const chat = select("#chat");
const chatAudio = select("#chat-audio");
const moods = [
  "friendly",
  "focused",
  "curious",
  "curious",
  "focused",
  "happy",
  "happy",
];

let generation = 0;
let enabled = true;
let blocked = false;
let pending = false;
try {
  enabled = localStorage.getItem("byte-muted") !== "yes";
} catch {
  /* Preferences are optional in private browsing. */
}

function stopVoice() {
  generation++;
  pending = false;
  player.pause();
  bot.classList.remove("talking");
}
function updateVoice() {
  const on = enabled && !blocked;
  voice.setAttribute("aria-pressed", String(on));
  select("#tour-audio").textContent = on ? "Mute" : "Hear Byte";
  chatAudio.textContent = on ? "Mute" : "Hear Byte";
  voice.title = on ? "Mute Byte’s voice" : "Hear Byte’s voice";
  voice.setAttribute("aria-label", voice.title);
  voice.querySelector("span").textContent = on ? "Mute Byte" : "Hear Byte";
}
updateVoice();
player.onended = player.onpause = () => {
  if (player.paused) bot.classList.remove("talking");
};
async function say(id) {
  stopVoice();
  if (!enabled || blocked) return;
  if (document.hidden) {
    pending = true;
    return;
  }
  const ticket = generation;
  player.src = "assets/voice/" + id + ".mp3";
  try {
    await player.play();
    if (ticket === generation && !player.paused) bot.classList.add("talking");
  } catch {
    if (ticket !== generation) return;
    // A browser playback restriction is temporary. Only explicit mute is stored.
    blocked = true;
    updateVoice();
  }
}
function dismiss() {
  clearTimeout(speechTimer);
  speech.classList.remove("speaking");
  stopVoice();
}
document.addEventListener(
  "click",
  () => {
    if (stopIndex < 0 && !chat.open && !navigating) dismiss();
  },
  true,
);
document.addEventListener("keydown", (event) => {
  if (stopIndex >= 0) {
    if (event.key === "Escape") endTour();
    return;
  }
  if (!chat.open && ["Escape", "Enter", " "].includes(event.key)) dismiss();
});
document.addEventListener("visibilitychange", () => {
  if (stopIndex >= 0) {
    if (document.hidden && !paused) pauseTour();
    return;
  }
  if (document.hidden) {
    if (!pending) dismiss();
  } else if (pending) speak();
});
window.addEventListener("pagehide", dismiss);
function speak() {
  if (chat.open || stopIndex >= 0 || navigating) return;
  clearTimeout(speechTimer);
  const text = SITE_CONTENT.guide[chapters[active].id];
  if (chapters[active].id === "practice") scoreTip.textContent = scoreHint;
  if (active === 0) {
    tip.textContent = text;
  } else {
    speech.textContent = text;
    speech.classList.add("speaking");
    speechTimer = setTimeout(() => speech.classList.remove("speaking"), 6500);
  }
  say(chapters[active].id);
}
function setSound(on) {
  enabled = on;
  blocked = false;
  try {
    localStorage.setItem("byte-muted", enabled ? "no" : "yes");
  } catch {
    /* Session only. */
  }
  updateVoice();
}
function toggleVoice() {
  setSound(blocked || !enabled);
  if (stopIndex >= 0) {
    if (paused) clearStop();
    else readStop();
    return;
  }
  if (!enabled) stopVoice();
  if (enabled) {
    if (chat.open) say(lastClip);
    else speak();
  }
}

voice.onclick = toggleVoice;
function look() {
  const dx = pointer && motion.matches ? pointer.x - centerX : 0;
  const dy = pointer && motion.matches ? pointer.y - centerY : 0;
  const range = docked ? 5 : Math.min(44, innerWidth * 0.04);
  const horizontal = Math.tanh(dx / 300);
  const vertical = Math.tanh(dy / 250);
  bot.style.setProperty("--eye-x", horizontal * 8 + "%");
  bot.style.setProperty("--eye-y", vertical * 10 + "%");
  bot.style.transform =
    "perspective(900px) translate(" +
    horizontal * range +
    "px," +
    vertical * range * 0.65 +
    "px) rotateY(" +
    horizontal * 26 +
    "deg) rotateX(" +
    vertical * -20 +
    "deg) rotate(" +
    (-5 + horizontal * 7) +
    "deg)";
}

const scoreTrack = select(".score-track");
const scoreTip = select(".score-tip");
const scoreButtons = [...document.querySelectorAll(".score-read")];
const scoreModes = [...document.querySelectorAll(".score-switch button")];
const scoreHint = "Select a number to ask Byte about it.";
let scorePosition = 0.25;
let scoreAnimation = 0;
function pointAtScore(index) {
  const end = index === 0 ? 0.25 : 0.75;
  const start = scorePosition;
  const since = performance.now();
  cancelAnimationFrame(scoreAnimation);
  function slide(now) {
    const t = motion.matches
      ? Math.min(1, Math.max(0, (now - since) / 460))
      : 1;
    scorePosition = start + (end - start) * t * t * (3 - 2 * t);
    schedule();
    if (t < 1) scoreAnimation = requestAnimationFrame(slide);
  }
  slide(since);
}
select(".score-switch").hidden = false;
scoreTip.textContent = scoreHint;
scoreModes.forEach((control, mode) => {
  if (!(control instanceof HTMLButtonElement)) return;
  control.onclick = () => {
    if (control.getAttribute("aria-pressed") === "true") return;
    scoreModes.forEach((button) =>
      button.setAttribute("aria-pressed", String(button === control)),
    );
    scoreButtons.forEach((button, i) => {
      const stat = SITE_CONTENT.signals[i];
      const number = button.querySelector("strong");
      number.querySelector("span").removeAttribute("data-count");
      number.querySelector("span").textContent = String(
        mode ? stat.peak : stat.count,
      );
      number.querySelector("sup").textContent = mode ? "" : stat.suffix;
      button.querySelector(".score-label").textContent = mode
        ? "Peak rating"
        : stat.milestone;
      if (motion.matches)
        number.animate(
          [
            { opacity: 0.3, translate: "0 5px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 260 },
        );
    });
    scoreTip.textContent = scoreHint;
  };
});
scoreButtons.forEach((button, i) => {
  if (!(button instanceof HTMLButtonElement)) return;
  button.disabled = false;
  button.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") pointAtScore(i);
  });
  button.onfocus = () => pointAtScore(i);
  button.onclick = () => {
    const key = SITE_CONTENT.signals[i].answer;
    pointAtScore(i);
    bot.dataset.mood = i ? "curious" : "happy";
    scoreTip.textContent = SITE_CONTENT.answers[key];
    if (enabled) {
      blocked = false;
      updateVoice();
      say("answers/" + key);
    }
  };
});
function positionGuide(bounds, chapter) {
  const small = compact.matches;
  const inToolkit = chapters[chapter].id === "toolkit";
  let endSize = small ? 48 : Math.min(80, innerWidth * 0.063);
  const target = route(chapters, chapter, small, motion.matches);
  if (chapters[chapter].id === "practice") {
    const rail = scoreTrack.getBoundingClientRect();
    endSize = small ? 44 : 56;
    const phase = motion.matches
      ? Math.max(
          0,
          Math.min(
            1,
            (innerHeight * 0.58 -
              chapters[chapter + 1].getBoundingClientRect().top) /
              (innerHeight * 0.16),
          ),
        )
      : 0;
    target.travelling = phase > 0;
    target.x =
      (rail.left + rail.width * scorePosition) * (1 - phase) + target.x * phase;
    target.y = (rail.top + rail.height / 2) * (1 - phase) + target.y * phase;
  }
  // Leave the skill rows unobstructed, even on narrow screens.
  if (inToolkit && !target.travelling) {
    endSize = small ? 44 : Math.min(60, innerWidth * 0.045);
    if (small && stopIndex < 0) {
      const title = select("#toolkit h2").getBoundingClientRect();
      const avatar = select(".portrait").getBoundingClientRect();
      const y = title.top + title.height / 2;
      const atHeader = y < 116;
      target.y = atHeader ? avatar.top + avatar.height / 2 : y;
      target.x = atHeader ? avatar.left + avatar.width / 2 : title.right - 48;
      guide.classList.toggle("at-header", atHeader);
    }
  }
  if (!inToolkit || target.travelling || stopIndex >= 0 || !small)
    guide.classList.remove("at-header");
  if (small && stopIndex >= 0 && !target.travelling) {
    const caption = select(".tour-info").getBoundingClientRect();
    target.x = caption.left + 24;
    target.y = caption.top + caption.height / 2;
  }
  const travel = Math.max(
    0,
    Math.min(
      1,
      scrollY /
        Math.max(
          1,
          Math.min(
            bounds.top + scrollY + bounds.height * 0.3,
            chapters[1].offsetTop - innerHeight * 0.5,
          ),
        ),
    ),
  );
  const t = motion.matches
    ? travel * travel * (3 - 2 * travel)
    : Number(travel >= 0.75);
  const size = bounds.width + (endSize - bounds.width) * t;
  centerX = (bounds.left + bounds.width / 2) * (1 - t) + target.x * t;
  centerY = (bounds.top + bounds.height / 2) * (1 - t) + target.y * t;
  centerY = Math.max(size / 2, Math.min(innerHeight - size / 2, centerY));
  guide.classList.toggle("west", centerX < innerWidth / 2);
  guide.classList.toggle("crossing", target.travelling);
  if (!guide.classList.contains("held")) paint(centerX, centerY);
  guide.style.transform =
    "translate3d(" +
    (centerX - size / 2) +
    "px," +
    (centerY - size / 2) +
    "px,0)";
  guide.style.width = size + "px";
  guide.classList.toggle("flying", t > 0 && t < 1);
  select(".companion").style.setProperty("--presence", String(1 - t));
  docked = t === 1;
  guide.classList.toggle("docked", docked);
  document.body.classList.toggle("guiding", docked);
  bot.setAttribute(
    "aria-label",
    docked ? "Ask Byte about Sakthi" : "Ask Byte for a portfolio tip",
  );
  look();
}

function track() {
  const distance = Math.max(
    1,
    document.documentElement.scrollHeight - innerHeight,
  );
  const fraction = Math.min(1, Math.max(0, scrollY / distance));
  const chapter =
    fraction >= 0.999
      ? chapters.length - 1
      : Math.max(
          0,
          chapters.findLastIndex(
            (el) => el.getBoundingClientRect().top <= innerHeight * 0.42,
          ),
        );
  positionGuide(home.getBoundingClientRect(), chapter);
  guide.dataset.scene = chapters[chapter].id;
  if (active !== chapter) {
    active = chapter;
    bot.dataset.mood = moods[chapter];
    if (chapters[chapter].id === "practice") {
      cancelAnimationFrame(scoreAnimation);
      scorePosition = 0.25;
      scoreTip.textContent = scoreHint;
    }
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (!intro.open && !chat.open && stopIndex < 0 && !navigating) {
      dismiss();
      if (active > 0 || enabled) speechTimer = setTimeout(speak, 320);
    }
  }
  select("header").classList.toggle("scrolled", scrollY > 40);
  progress.style.transform = "scaleX(" + fraction + ")";
}
let frame = 0;
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    track();
  });
}
addEventListener(
  "scroll",
  () => {
    document.body.classList.remove("tracking");
    schedule();
  },
  { passive: true },
);
addEventListener("resize", schedule);
motion.onchange = schedule;
const layoutObserver = new ResizeObserver(schedule);
layoutObserver.observe(document.body);
layoutObserver.observe(home);
layoutObserver.observe(tour);
track();
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!motion.matches) continue;
      if (!target.hasAttribute("data-count")) target.classList.add("reveal");
      const count = target.getAttribute("data-count");
      if (count) {
        const start = performance.now();
        function tick(now) {
          if (!target.hasAttribute("data-count")) return;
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
  "Type origin to see how satellites help spot oil spills.",
  "Try coding to see his contest ratings.",
  "Type ProofWork to follow a submission.",
  "Try skills to explore his toolkit.",
  "Type help to see what you can do here.",
];
let tipIndex = 0;
bot.onclick = (event) => {
  if (bot.dataset.dragged && event.detail) return;
  if (docked) {
    openChat();
    return;
  }
  if (blocked) {
    blocked = false;
    updateVoice();
    speak();
  } else {
    bot.dataset.mood = ["curious", "happy", "focused"][tipIndex % 3];
    tip.textContent = tips[tipIndex];
    say("tip" + tipIndex);
    tipIndex = (tipIndex + 1) % tips.length;
  }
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
  if (!target && name && name !== "help") {
    openChat();
    askQuestion(field.value);
    return;
  }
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
    if (chat.open || intro.open) return;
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
    pointer = { x, y };
    select(".companion").style.setProperty(
      "--dots-x",
      (x / innerWidth) * 12 + "px",
    );
    select(".companion").style.setProperty(
      "--dots-y",
      (y / innerHeight) * 12 + "px",
    );
    look();
  },
  { passive: true },
);
document.documentElement.onpointerleave = () => {
  document.body.classList.remove("tracking");
  pointer = null;
  look();
};

const conversation = select("#conversation");
const question = select("#question");
const prompts = select("#prompts");
let previousTopic = "";
let lastClip = "answers/hello";
const suggestions = {
  projects: ["What is ProofWork?", "DevCollab", "ORIGIN"],
  proofwork: ["How does grading work?", "ProofWork stack"],
  devcollab: ["How does it sync?", "Other projects"],
  origin: ["Which model does it use?", "Other projects"],
  skills: ["Languages", "Web frameworks", "Databases", "Machine learning"],
  bio: ["Education", "Internships", "Achievements"],
  study: ["CGPA", "Leadership", "Certifications"],
  practice: ["CodeChef", "Hackathons"],
};
function suggest(topic) {
  const choices = suggestions[topic] || [
    "Who is Sakthi?",
    "Skills",
    "Projects",
    "Contact",
  ];
  prompts.replaceChildren(
    ...choices.map((label) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => {
        askQuestion(label);
        question.focus({ preventScroll: true });
      };
      return button;
    }),
  );
}
function openChat() {
  endTour();
  navigating = false;
  clearTimeout(navigationTimer);
  chat.style.setProperty(
    "--chat-x",
    Math.min(
      innerWidth - 500,
      Math.max(20, centerX > innerWidth / 2 ? centerX - 535 : centerX + 55),
    ) + "px",
  );
  dismiss();
  document.body.classList.remove("tracking");
  select("#section-replay").hidden = !docked;
  chat.showModal();
  question.focus({ preventScroll: true });
  conversation.scrollTop = conversation.scrollHeight;
}
function replyLink(topic) {
  const links = SITE_CONTENT.profile.links;
  const project =
    {
      proofstack: "proofwork",
      grading: "proofwork",
      sync: "devcollab",
      model: "origin",
    }[topic] || topic;
  const item = SITE_CONTENT.projects.find((p) => p.id === project);
  if (item) return [item.name, "#" + item.id];
  if (
    ["study", "grade", "leadership", "cert", "intern", "awards"].includes(topic)
  )
    return ["Background", "#background"];
  if (["skills", "core", "web", "languages", "data"].includes(topic))
    return ["Skills", "#toolkit"];
  return {
    bio: ["About", "#about"],
    projects: ["Projects", "#work"],
    contact: ["LinkedIn", links.linkedin],
    github: ["GitHub", links.github],
    resume: ["Download résumé", links.resume],
    practice: ["LeetCode", links.leetcode],
    chef: ["CodeChef", links.codechef],
  }[topic];
}
function playReply(clip) {
  lastClip = clip;
  if (!enabled) return;
  blocked = false;
  updateVoice();
  say(clip);
}
function askQuestion(value) {
  const text = value.trim();
  chat.classList.add("thinking");
  setTimeout(() => chat.classList.remove("thinking"), 480);
  if (!text) return;
  const command =
    /^(?:please )?(?:show me|take me to|go to|open|navigate to|explain|walk me through)\b/i.test(
      text,
    );
  const topic = /best project|featured project/i.test(text)
    ? "proofwork"
    : byteTopic(text, previousTopic);
  previousTopic = topic;
  const request = document.createElement("p");
  request.className = "visitor";
  request.textContent = text;
  const answer = document.createElement("p");
  answer.textContent = SITE_CONTENT.answers[topic];
  const clip = "answers/" + topic;
  const controls = document.createElement("span");
  const replay = document.createElement("button");
  replay.textContent = "↻ Replay";
  replay.onclick = () => {
    lastClip = clip;
    if (!enabled) toggleVoice();
    else playReply(clip);
  };
  controls.append(replay);
  const target = replyLink(topic);
  if (target) {
    const link = document.createElement("a");
    link.textContent = target[0] + " ↗";
    link.href = target[1];
    if (topic === "resume") link.download = "";
    link.onclick = () => chat.close();
    controls.append(link);
  }
  answer.append(controls);
  conversation.append(request, answer);
  suggest(topic);
  question.value = "";
  conversation.scrollTop = conversation.scrollHeight;
  if (command && target?.[1].startsWith("#")) {
    chat.onclose = () => {
      chat.onclose = dismiss;
      navigateWithByte(target[1].slice(1), clip, topic);
    };
    chat.close();
  } else playReply(clip);
}
select("#ask").onclick = openChat;
select("#section-replay").onclick = () => {
  const id = chapters[active].id;
  const intro = document.createElement("p");
  intro.textContent = SITE_CONTENT.guide[id];
  conversation.append(intro);
  conversation.scrollTop = conversation.scrollHeight;
  playReply(id);
};
select("#chat-close").onclick = () => chat.close();
chat.onclose = dismiss;
chatAudio.onclick = () => toggleVoice();
select("#ask-form").onsubmit = (e) => {
  e.preventDefault();
  askQuestion(question.value);
};
suggest("");

// Use the same player for the tour, free scrolling and questions. A new stop
// invalidates both the previous playback promise and its delayed advance.
const stops = [
  ["top", "Welcome", "top"],
  ["proofwork", "ProofWork", "answers/proofwork"],
  ["devcollab", "DevCollab", "answers/devcollab"],
  ["origin", "ORIGIN", "answers/origin"],
  ["about", "About Sakthi", "answers/bio"],
  ["toolkit", "Skills", "answers/skills"],
  ["practice", "Coding", "practice"],
  ["background", "Experience", "answers/intern"],
  ["contact", "Connect", "contact"],
];
function visit(id) {
  const project = SITE_CONTENT.projects.some((p) => p.id === id);
  if (project) {
    history.replaceState(null, "", "#" + id);
    select('.project-routes a[href="#' + id + '"]')?.click();
  }
  const target = project
    ? select(".project-routes") || select("#work")
    : select("#" + id);
  if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  if (project) {
    window.scrollTo({
      top:
        scrollY +
        target.getBoundingClientRect().top -
        select(".bar").offsetHeight -
        12,
      behavior: motion.matches ? "smooth" : "instant",
    });
  } else
    target.scrollIntoView({ behavior: motion.matches ? "smooth" : "instant" });
}
function navigateWithByte(id, clip, topic) {
  navigating = true;
  clearTimeout(navigationTimer);
  visit(id);
  playReply(clip);
  speech.textContent = SITE_CONTENT.answers[topic];
  speech.classList.add("speaking");
  navigationTimer = setTimeout(() => {
    navigating = false;
    dismiss();
  }, 10500);
}
function clearStop() {
  clearTimeout(advanceTimer);
  clearInterval(demoTimer);
  player.onended = null;
  dismiss();
}
function endTour() {
  if (stopIndex < 0) return;
  clearStop();
  stopIndex = -1;
  tour.hidden = true;
  document.body.classList.remove("touring");
  if (
    tour.contains(document.activeElement) ||
    document.activeElement === document.body
  ) {
    const current = chapters[active];
    current.tabIndex = -1;
    current.focus({ preventScroll: true });
  }
  schedule();
}
function nextStop() {
  if (tour.hidden) return;
  if (++stopIndex === stops.length) {
    endTour();
    return;
  }
  const [id, title, clip] = stops[stopIndex];
  paused = false;
  select("#pause").textContent = "Pause";
  select("#next-stop").textContent =
    stopIndex === stops.length - 1 ? "Finish" : "Skip →";
  select(".tour-info strong").textContent =
    stopIndex + 1 + " / " + stops.length + " · " + title;
  select(".tour-info span").textContent = clip.startsWith("answers/")
    ? SITE_CONTENT.answers[clip.slice(8)]
    : SITE_CONTENT.guide[clip];
  visit(id);
  schedule();
  readStop();
}
async function readStop() {
  clearStop();
  const [id, , clip] = stops[stopIndex];
  if (["proofwork", "devcollab", "origin"].includes(id)) {
    let stage = 0;
    demoTimer = setInterval(() => {
      const buttons = document.querySelectorAll(
        "#" + id + " :is(.proof-controls,.stage-controls) button",
      );
      if (paused) return;
      const button = buttons[stage + 1];
      if (button instanceof HTMLButtonElement) {
        stage++;
        button.click();
      }
      if (stage >= 2) clearInterval(demoTimer);
    }, 1900);
  }
  const ticket = generation + 1;
  await say(clip);
  if (ticket !== generation || paused || stopIndex < 0) return;
  if (blocked || !enabled) advanceTimer = setTimeout(nextStop, 6800);
  else
    player.onended = () => {
      bot.classList.remove("talking");
      advanceTimer = setTimeout(nextStop, 900);
    };
}
function pauseTour() {
  paused = !paused;
  select("#pause").textContent = paused ? "Resume" : "Pause";
  if (paused) {
    clearTimeout(advanceTimer);
    player.pause();
  } else if (enabled && !blocked && player.onended && !player.ended) {
    player
      .play()
      .then(() => {
        if (!player.paused) bot.classList.add("talking");
      })
      .catch(() => {
        if (stopIndex >= 0 && !paused) readStop();
      });
  } else readStop();
}
select("#follow").onclick = () => {
  navigating = false;
  clearTimeout(navigationTimer);
  blocked = false;
  updateVoice();
  tour.hidden = false;
  document.body.classList.add("touring");
  nextStop();
  select("#pause").focus({ preventScroll: true });
};
select("#next-stop").onclick = nextStop;
select("#pause").onclick = pauseTour;
select("#tour-audio").onclick = toggleVoice;
select("#exit-tour").onclick = endTour;
function interrupt() {
  endTour();
  if (navigating) {
    clearTimeout(navigationTimer);
    navigating = false;
    dismiss();
  }
}
addEventListener("wheel", interrupt, { passive: true });
addEventListener("touchmove", interrupt, { passive: true });
document.addEventListener("keydown", (e) => {
  if (
    [
      "PageDown",
      "PageUp",
      "Home",
      "End",
      "ArrowDown",
      "ArrowUp",
      "Escape",
    ].includes(e.key)
  )
    interrupt();
});
document.addEventListener(
  "click",
  (e) => {
    if (
      e.isTrusted &&
      e.target instanceof Element &&
      !e.target.closest("#tour,#follow,.voice")
    )
      interrupt();
  },
  true,
);

startIntro(intro, motion, enabled, setSound, () => {
  track();
  speak();
});
