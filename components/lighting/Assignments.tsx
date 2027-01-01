import { useEffect, useState } from "react";
import { assignments, evaluate, type Assignment } from "../../lib/optics/assignments";
import type { Shot } from "../../lib/optics/field";

const key = "framewise:field:assignments:1";
type Result = { shot: Shot; id: number; task: Assignment };
type Props = { shot: Shot; openScene: (scene: Shot["scene"]) => void; ready: boolean };

export function Assignments({ shot, openScene, ready }: Props) {
  const [task, choose] = useState<Assignment>(assignments[0]);
  const [result, setResult] = useState<Result | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [localOnly, setLocalOnly] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown;
      if (Array.isArray(saved)) setCompleted(assignments.filter(a => saved.includes(a.title)).map(a => a.title));
    } catch {
      setLocalOnly(true);
    }
  }, []);
  const checks = result ? evaluate(result.task, result.shot) : [];
  const passed = checks.length > 0 && checks.every(item => item.pass);
  const check = () => {
    const next = { shot, task, id: attempt + 1 };
    setAttempt(next.id);
    setResult(next);
    if (!evaluate(task, shot).every(c => c.pass) || completed.includes(task.title)) return;
    const done = [...completed, task.title];
    setCompleted(done);
    try {
      localStorage.setItem(key, JSON.stringify(done));
    } catch {
      setLocalOnly(true);
    }
  };
  return (
    <section className="fw-assign" aria-label="Assignments">
      <div className="fw-field-line">
        <h2>Assignments</h2>
        <span>{completed.length} / {assignments.length} complete</span>
      </div>
      <label className="fw-format">
        Choose a task
        <select value={task.title} onChange={e => {
          const selected = assignments.find(a => a.title === e.currentTarget.value);
          if (selected) {
            choose(selected);
            setResult(null);
            setHint(false);
            if (selected.scene !== shot.scene) openScene(selected.scene);
          }
        }}>
          {assignments.map(a => <option key={a.title} value={a.title}>
            {a.title}{completed.includes(a.title) ? " ✓" : ""}
          </option>)}
        </select>
      </label>
      <p>{task.brief}</p>
      <div className="fw-field-line">
        <button type="button" onClick={() => setHint(!hint)} aria-expanded={hint}>{hint ? "Hide hint" : "Show hint"}</button>
        {shot.scene === task.scene ?
          <button type="button" disabled={!ready} className="fw-light" onClick={check}>Check shot</button> :
          <button type="button" className="fw-light" onClick={() => openScene(task.scene)}>Open {task.scene}</button>}
      </div>
      {hint && <p>{task.hint}</p>}
      {result && <div role="status">
        <strong>{passed ? "Assignment complete" : "Try again"} · Attempt {result.id}</strong>
        <ul>{checks.map(item => <li key={item.label} data-pass={item.pass}>
          {item.pass ? "✓ " : "× "}{item.label}
        </li>)}</ul>
      </div>}
      <p className="fw-assign-note">{localOnly ? "Progress lasts until reload." : "Completed tasks are saved in this browser."}</p>
    </section>
  );
}
