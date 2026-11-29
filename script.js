const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const content = window.SITE_CONTENT;
if (content) {
  const links = content.profile.links;
  document
    .querySelectorAll('a[href*="linkedin.com/in/sakthisanjaym"]')
    .forEach((link) => {
      link.href = links.linkedin;
    });
  document
    .querySelectorAll('a[href*="github.com/SAKTHISANJAY13"]')
    .forEach((link) => {
      if (
        !link.href.includes("/DevCollab") &&
        !link.href.includes("/ResumeRanker")
      )
        link.href = links.github;
    });
  document.querySelectorAll(".resume-download").forEach((link) => {
    link.href = links.resume;
  });
  const summary = document.querySelector(".hero-summary");
  if (summary) summary.textContent = content.profile.summary;
  document.querySelectorAll(".intro-body p").forEach((paragraph, index) => {
    if (content.profile.about[index])
      paragraph.textContent = content.profile.about[index];
  });
  document.querySelectorAll("#work .project").forEach((article, index) => {
    const project = content.projects[index];
    if (!project) return;
    article.querySelector("h3").textContent = project.name;
    article.querySelector(".project-lede").textContent = project.lede;
    const meta = article.querySelectorAll(".project-meta span");
    if (meta[0]) meta[0].textContent = project.category;
    if (meta[1]) meta[1].textContent = project.date;
    const rows = article.querySelectorAll(".case-row p");
    if (rows[0]) rows[0].textContent = project.question;
    if (rows[1]) rows[1].textContent = project.design;
    const tags = article.querySelector(".tags");
    if (tags)
      tags.innerHTML = project.tags
        .map((tag) => `<span>${tag}</span>`)
        .join("");
    const repoLink = article.querySelector(".project-link");
    if (project.repo && repoLink) repoLink.href = project.repo;
    if (project.note) {
      let note = article.querySelector(".project-note");
      if (!note) {
        note = document.createElement("p");
        note.className = "project-note";
        article.querySelector(".project-copy").append(note);
      }
      note.textContent = project.note;
    }
  });
  document.querySelectorAll(".detail-line").forEach((line, index) => {
    const item = content.education[index];
    if (!item) return;
    line.querySelector("span").textContent = item.label;
    const p = line.querySelector("p");
    p.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = item.title;
    p.append(
      title,
      document.createElement("br"),
      document.createTextNode(item.detail),
    );
    if (item.note) {
      p.append(
        document.createElement("br"),
        document.createTextNode(item.note),
      );
    }
  });
  document.querySelectorAll(".skill-groups > div").forEach((row, index) => {
    const item = content.skills[index];
    if (item) {
      row.querySelector("span").textContent = item.label;
      row.querySelector("p").textContent = item.value;
    }
  });
  document.querySelectorAll(".signal-grid > div").forEach((card, index) => {
    const item = content.signals[index];
    if (!item) return;
    card.querySelector("h3").textContent = item.title;
    const details = card.querySelectorAll("p:not(.signal-label)");
    if (details[0]) details[0].textContent = item.detail;
    if (item.note && details[1]) details[1].textContent = item.note;
    const link = card.querySelector("a");
    if (link) {
      link.href = links[item.urlKey];
      link.firstChild.textContent = item.link + " ";
    }
  });
}

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const progressTrack = document.querySelector(".scroll-progress");
if (progressTrack) {
  let progressFrame = 0;
  const updateProgress = () => {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    const progress = distance > 0 ? window.scrollY / distance : 0;
    progressTrack.style.setProperty(
      "--scroll-progress",
      String(Math.min(1, Math.max(0, progress))),
    );
    progressFrame = 0;
  };
  const queueProgress = () => {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateProgress);
  };
  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);
  updateProgress();
}

const journeyDock = document.querySelector(".journey-dock");
const journeyCount = document.querySelector(".journey-count");
const journeyTitle = document.querySelector(".journey-title");
const journeyNext = document.querySelector(".journey-next");
const chapters = [
  { id: "about", title: "A little context" },
  { id: "work", title: "Selected work" },
  { id: "approach", title: "How I think" },
  { id: "about-details", title: "The person behind the build" },
  { id: "toolkit", title: "Current toolkit" },
  { id: "signals", title: "Outside the build" },
  { id: "contact", title: "Open channel" },
];
if (journeyDock && journeyCount && journeyTitle && journeyNext) {
  const chapterSections = chapters
    .map((chapter) => ({ ...chapter, element: document.getElementById(chapter.id) }))
    .filter((chapter) => chapter.element);
  let journeyFrame = 0;
  const updateJourney = () => {
    const marker = window.innerHeight * 0.42;
    let activeIndex = 0;
    chapterSections.forEach((chapter, index) => {
      if (chapter.element.getBoundingClientRect().top <= marker) activeIndex = index;
    });
    const current = chapterSections[activeIndex];
    const next = chapterSections[activeIndex + 1];
    journeyCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(chapterSections.length).padStart(2, "0")}`;
    journeyTitle.textContent = current?.title || "Start here";
    journeyNext.href = next ? `#${next.id}` : "#top";
    journeyNext.querySelector("strong").textContent = next?.title || "Back to the beginning";
    journeyNext.querySelector("i").textContent = next ? "↘" : "↑";
    journeyDock.classList.toggle("is-active", window.scrollY > 300);
    journeyFrame = 0;
  };
  const queueJourney = () => {
    if (!journeyFrame) journeyFrame = window.requestAnimationFrame(updateJourney);
  };
  window.addEventListener("scroll", queueJourney, { passive: true });
  window.addEventListener("resize", queueJourney);
  updateJourney();
}

// A quiet, lagging cursor accent for precise pointer devices only.
const cursor = document.querySelector(".cursor-follower");
if (
  cursor &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !reducedMotion
) {
  document.body.classList.add("has-custom-cursor");
  let frame = 0;
  let pointerX = -50;
  let pointerY = -50;
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!frame) {
      frame = window.requestAnimationFrame(() => {
        cursor.style.setProperty("--cursor-x", `${pointerX}px`);
        cursor.style.setProperty("--cursor-y", `${pointerY}px`);
        frame = 0;
      });
    }
    cursor.classList.toggle(
      "is-hovering",
      Boolean(event.target.closest("a, button, [role='button']")),
    );
  });
  document.documentElement.addEventListener("pointerleave", () => {
    cursor.style.opacity = "0";
  });
  document.documentElement.addEventListener("pointerenter", () => {
    cursor.style.opacity = "";
  });
}

document
  .querySelectorAll("main section:not(.hero) .section-label, main section:not(.hero) h2")
  .forEach((item) => item.classList.add("reveal"));
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Add a restrained pointer tilt to the portrait orbit on devices with a mouse.
const portrait = document.querySelector(".portrait-wrap");
if (
  portrait &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !reducedMotion
) {
  portrait.addEventListener("pointermove", (event) => {
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portrait.style.setProperty("--pointer-x", `${x * 9}px`);
    portrait.style.setProperty("--pointer-y", `${y * 7}px`);
  });
  portrait.addEventListener("pointerleave", () => {
    portrait.style.setProperty("--pointer-x", "0px");
    portrait.style.setProperty("--pointer-y", "0px");
  });
}
