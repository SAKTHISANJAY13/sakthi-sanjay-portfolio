import { useState } from "react";
export function ProofWorkPreview({ project }) {
  const [active, setActive] = useState(0);
  const stage = project.stages[active];
  return (
    <div className="evidence-instrument">
      <div className="instrument-label">
        <span>ProofWork</span>
        <small>WORKFLOW STUDY</small>
      </div>
      <div className="paper-field" aria-hidden="true">
        <div className="sheet shadow-sheet" />
        <div className="sheet evidence-sheet" key={active}>
          <span className="sheet-symbol">{stage.symbol}</span>
          <small>{stage.input}</small>
          <strong>{stage.title}</strong>
          <div className="sheet-rule" />
          <span>{stage.output} ↗</span>
        </div>
      </div>
      <div
        className="proof-controls"
        role="group"
        aria-label="Explore the ProofWork workflow"
      >
        {project.stages.map(({ label }, i) => (
          <button
            key={label}
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="proof-explanation" aria-live="polite">
        {stage.detail}
      </p>
    </div>
  );
}
