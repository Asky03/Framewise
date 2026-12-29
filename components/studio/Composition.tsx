"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { imagePath } from "../../data/images";
import { clampShift, exercises, limit, original, project, suggestion, type Crop, type Exercise } from "../../lib/optics/composition";
import StudioNav from "./StudioNav";
import "./studio.css";

const options = Object.keys(exercises) as Exercise[];
const start = (key: Exercise) => ({
  x: key === "symmetry" ? -9 : key === "space" ? 9 : 0,
  y: 0,
  zoom: key === "thirds" ? 1.55 : key === "frame" ? 1.9 : 1.2,
});

export default function Composition() {
  const [rule, setRule] = useState<Exercise>("thirds");
  const [crop, setCrop] = useState<Crop>(start("thirds"));
  const [guides, setGuides] = useState(true);
  const [before, setBefore] = useState(false);
  const drag = useRef<{ x: number; y: number; from: Crop; id: number } | null>(null);
  const task = exercises[rule];
  const frame = before ? original : crop;
  const zoom = frame.zoom;
  const x = project(task.anchor[0], frame.x, zoom);
  const y = project(task.anchor[1], frame.y, zoom);
  const aligned = Math.hypot(x - task.target[0], y - task.target[1]) < 5;
  const move = (x: number, y: number, z: number) => {
    setBefore(false);
    setCrop({ x: clampShift(x, z), y: clampShift(y, z), zoom: z });
  };
  const choose = (name: Exercise) => {
    setRule(name);
    setCrop(start(name));
    setBefore(false);
    setGuides(true);
    drag.current = null;
  };
  const axis = (name: "x" | "y", label: string) => (
    <label className="fw-crop-input">{label}
      <input type="range" min={-limit(crop.zoom)} max={limit(crop.zoom)} step="any" value={crop[name]}
        disabled={crop.zoom === 1} aria-valuetext={Math.round(crop[name]) + "%"}
        onChange={e => move(name === "x" ? e.currentTarget.valueAsNumber : crop.x,
          name === "y" ? e.currentTarget.valueAsNumber : crop.y, crop.zoom)} />
    </label>
  );
  return (
    <div className="fw-sheet">
      <StudioNav page="composition" />
      <main>
        <div className="fw-heading">
          <h1>Composition.</h1>
          <button type="button" onClick={() => choose(rule)}>Reset</button>
        </div>
        <div className="fw-workspace">
          <section className="fw-display" aria-label="Composition preview">
            <div className="fw-toolbar">
              <div className="fw-actions">
                <button type="button" aria-pressed={guides} onClick={() => setGuides(v => !v)}>Guides</button>
                <button type="button" aria-pressed={before} onClick={() => setBefore(v => !v)}>
                  {before ? "Back to crop" : "Show original"}
                </button>
                <button className="fw-light" type="button" onClick={() => { setBefore(false); setCrop(suggestion(rule)); }}>
                  Try example
                </button>
              </div>
            </div>
            <div className="fw-stage">
              <div className="fw-crop"
                onPointerDown={e => {
                  if (!e.isPrimary || e.button !== 0 || before) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag.current = { x: e.clientX, y: e.clientY, from: crop, id: e.pointerId };
                }}
                onPointerMove={e => {
                  const d = drag.current;
                  if (!d || d.id !== e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  const { width, height } = e.currentTarget.getBoundingClientRect();
                  move(d.from.x + (e.clientX - d.x) * 100 / width, d.from.y + (e.clientY - d.y) * 100 / height, d.from.zoom);
                }}
                onLostPointerCapture={() => { drag.current = null; }}
                onPointerCancel={() => { drag.current = null; }}>
                <Image src={imagePath(task.image)} alt={task.alt} fill unoptimized draggable={false}
                  style={{ transform: "translate(" + frame.x + "%," + frame.y + "%) scale(" + zoom + ")" }} />
                {rule === "frame" && !before && <div className="fw-window">
                  <Image src={imagePath("lens")} fill alt="" unoptimized draggable={false} />
                </div>}
                {guides && !before && <div className="fw-crop-guides" data-rule={rule} aria-hidden="true">
                  {(rule === "thirds" || rule === "space") && <div className="fw-thirds" />}
                  {rule === "lines" && <div className="fw-shore" style={{
                    left: project(2, frame.x, zoom) + "%", top: project(65, frame.y, zoom) + "%",
                    width: 87 * zoom + "%",
                  }} />}
                  <span className="fw-target" style={{ left: task.target[0] + "%", top: task.target[1] + "%" }} />
                  <span className="fw-anchor" style={{ left: x + "%", top: y + "%" }} />
                </div>}
              </div>
            </div>
            <div className="fw-caption">
              <p>{before ? "Original framing" : "Drag the photograph to reframe it."}</p>
              <span>{before ? "Original" : !guides ? "Guides off" : aligned ? "Aligned with the example" : "Move the dot toward the ring"}</span>
            </div>
          </section>
          <section className="fw-controls fw-compose-controls" aria-label="Composition exercises">
            <div className="fw-rule-list" role="group" aria-label="Choose a technique">
              {options.map(name => <button type="button" key={name} aria-pressed={rule === name}
                onClick={() => choose(name)}>{exercises[name].name}</button>)}
            </div>
            <div className="fw-task">
              <h2>{task.title}</h2>
              <p>{task.prompt}</p>
            </div>
            <label className="fw-crop-input">Zoom <output>{crop.zoom.toFixed(2)}×</output>
              <input type="range" min={1} max={2.2} step={0.01} value={crop.zoom}
                onChange={e => move(crop.x, crop.y, e.currentTarget.valueAsNumber)} />
            </label>
            {axis("x", "Horizontal position")}
            {axis("y", "Vertical position")}
            <p className="fw-gear-note">{task.hint}</p>
          </section>
        </div>
      </main>
    </div>
  );
}
