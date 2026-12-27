import { useEffect, useState, useRef } from "react";
import { ProofWorkPreview } from "./ProofWork.jsx";
import { createRoot } from "react-dom/client";

const content = SITE_CONTENT;
const projects = content.projects;
// Read the pre-rendered diagrams and icon URLs once. The static page is the
// fallback and the single source for both hand-authored art and asset paths.
const iconUrls = new Map(
  [...document.querySelectorAll(".tech-grid li img")].map((img) => [
    img.parentElement.textContent.trim(),
    img.getAttribute("src"),
  ]),
);
const diagramArt = projects.map(
  (p) => document.querySelector("#" + p.id + " .diagram")?.innerHTML,
);
const groups = [...document.querySelectorAll(".skills details")].map((el) => ({
  label: el.querySelector("summary").textContent,
  names: [...el.querySelectorAll("li")].map((li) => li.textContent.trim()),
}));

function TechList({ names, className }) {
  return (
    <ul className={className}>
      {names.map((name) => (
        <li key={name}>
          {iconUrls.has(name) && (
            <img
              width="24"
              height="24"
              loading="lazy"
              alt=""
              src={iconUrls.get(name)}
            />
          )}{" "}
          {name}
        </li>
      ))}
    </ul>
  );
}
function DiagramPlayer({ project, index, stage, setStage }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (stage === project.stages.length - 1) setPlaying(false);
      else setStage(stage + 1);
    }, 2100);
    return () => clearTimeout(timer);
  }, [playing, stage, project, setStage]);
  return (
    <div className="plate">
      <div className="plate-head mono">
        <span>{project.diagram}</span>
        <button
          className="play"
          aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}
          onClick={() => {
            if (!playing) setStage(0);
            setPlaying(!playing);
          }}
        >
          {playing ? "Ⅱ Pause" : "▷ Play flow"}
        </button>
      </div>
      <svg
        className="diagram"
        role="img"
        aria-label={project.diagram}
        viewBox="0 0 480 235"
        dangerouslySetInnerHTML={{ __html: diagramArt[index] }}
      />
      <div
        className="stage-controls"
        role="group"
        aria-label="Inspect diagram stages"
      >
        {project.stages.map(([label], j) => (
          <button
            key={label}
            data-step={j}
            aria-pressed={stage === j}
            onClick={() => {
              setPlaying(false);
              setStage(j);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="annotation" aria-live="polite" key={stage}>
        {project.stages[stage][1]}
      </p>
    </div>
  );
}
function CaseStudy({ project: p, index }) {
  const [stage, setStage] = useState(0);
  return (
    <article className={"project show p" + index} id={p.id} data-stage={stage}>
      {p.id === "proofwork" ? (
        <ProofWorkPreview project={p} />
      ) : (
        <DiagramPlayer
          project={p}
          index={index}
          stage={stage}
          setStage={setStage}
        />
      )}
      <div className="project-text">
        <span className="mono">{p.field}</span>
        <h3>{p.name}</h3>
        <p>{p.lede}</p>
        <TechList names={p.tags} className="tags" />
        <details>
          <summary>Engineering notes</summary>
          <h4>The question</h4>
          <p>{p.question}</p>
          <h4>The implementation</h4>
          <p>{p.design}</p>
        </details>
        <a
          className="line-link"
          href={p.repo || content.profile.links.resume}
          download={p.repo ? undefined : true}
        >
          {p.id === "proofwork"
            ? "View repository ↗"
            : p.repo
              ? "View repository ↗"
              : "Project in résumé ↓"}
        </a>
        {p.id === "proofwork" && (
          <a
            className="line-link demo-link"
            href={content.profile.links.linkedin}
          >
            Request a demo ↗
          </a>
        )}
        {p.demo && (
          <a className="line-link demo-link" href={p.demo}>
            Live demo ↗
          </a>
        )}
      </div>
    </article>
  );
}
const fromHash = () => projects.findIndex((p) => "#" + p.id === location.hash);
function ProjectExplorer() {
  const start = useRef(null);
  const [index, setIndex] = useState(() => Math.max(0, fromHash()));
  useEffect(() => {
    function follow() {
      const i = fromHash();
      if (i >= 0) {
        setIndex(i);
        document.querySelector("#work").scrollIntoView();
      }
    }
    addEventListener("hashchange", follow);
    if (fromHash() >= 0) follow();
    return () => removeEventListener("hashchange", follow);
  }, []);
  function show(i) {
    const next = (i + projects.length) % projects.length;
    const hash = "#" + projects[next].id;
    if (location.hash !== hash) history.pushState(null, "", hash);
    setIndex(next);
  }
  return (
    <div
      className="carousel"
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX;
        const dy = e.changedTouches[0].clientY - start.current.clientY;
        start.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy))
          show(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="stepper">
        <span aria-live="polite">
          {index + 1} / {projects.length}
        </span>
        <button aria-label="Previous project" onClick={() => show(index - 1)}>
          ←
        </button>
        <button aria-label="Next project" onClick={() => show(index + 1)}>
          →
        </button>
      </div>
      <div className="project-index project-routes">
        {projects.map((p, i) => (
          <a
            key={p.id}
            href={"#" + p.id}
            aria-current={i === index ? "true" : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              show(i);
            }}
          >
            <span>
              <small>{p.field}</small>
              <strong>{p.name}</strong>
            </span>
            <b aria-hidden="true">↘</b>
          </a>
        ))}
      </div>
      {projects.map((p, i) =>
        i === index ? (
          <CaseStudy key={p.id} project={p} index={i} />
        ) : (
          <span key={p.id} id={p.id} hidden />
        ),
      )}
    </div>
  );
}
function SkillRow({ group }) {
  const [open, setOpen] = useState(true);
  const number = String(group.index + 1).padStart(2, "0");
  const id = "skill-" + number;
  return (
    <div className="skill-row">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <span aria-hidden="true">{number}</span>
          {group.label}
        </button>
      </h3>
      <div id={id} hidden={!open}>
        <TechList names={group.names} className="tech-grid" />
      </div>
    </div>
  );
}
function StackFinder() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const filter = query.trim().toLowerCase();
  const matches = groups
    .map((group, index) => ({ ...group, index }))
    .filter((g) => category === "All" || category === g.label)
    .map((g) => ({
      ...g,
      names: g.names.filter(
        (n) =>
          n.toLowerCase().includes(filter) ||
          g.label.toLowerCase().includes(filter),
      ),
    }))
    .filter((g) => g.names.length);
  return (
    <>
      <div className="skill-tools">
        <label className="skill-search">
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            placeholder="Search toolkit"
            aria-label="Find a technology or category"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCategory("All");
            }}
          />
        </label>
        <label className="skill-filter">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setQuery("");
            }}
          >
            <option value="All">All categories</option>
            {groups.map((g) => (
              <option key={g.label}>{g.label}</option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="m3 6 5 5 5-5" />
          </svg>
        </label>
      </div>
      <div className="skill-index">
        {matches.length === 0 && (
          <p role="status">
            No matches. Try a tool like Redis or a category like Frontend.
          </p>
        )}
        {matches.map((g) => (
          <SkillRow key={g.label + Boolean(filter) + category} group={g} />
        ))}
      </div>
    </>
  );
}
createRoot(document.querySelector("#project-explorer")).render(
  <ProjectExplorer />,
);
createRoot(document.querySelector(".skills")).render(<StackFinder />);

function PalettePicker() {
  const [palette, setPalette] = useState("Cobalt");
  return (
    <div className="palette" role="group" aria-label="Choose a color palette">
      <span>Accent</span>
      {["Cobalt", "Tangerine", "Lagoon"].map((name) => (
        <button
          type="button"
          key={name}
          data-tone={name}
          aria-pressed={name === palette}
          aria-label={name}
          title={name}
          onClick={() => {
            setPalette(name);
            document.documentElement.dataset.tone = name;
          }}
        />
      ))}
    </div>
  );
}
createRoot(document.querySelector("#palette-picker")).render(<PalettePicker />);
