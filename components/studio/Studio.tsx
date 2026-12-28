"use client";

import { useEffect, useRef, useState } from "react";
import { cabin, focalLengths, formats, initial, metres, optics, presets, stops, type Settings } from "../../lib/optics/studio";
import StudioNav from "./StudioNav";
import { useFocusPull } from "./FocusPull";
import { Dial } from "./Dial";
import { Viewfinder } from "./Viewfinder";
import { SideView } from "./SideView";
import { Orbit } from "./Orbit";
import "./studio.css";

const views = ["Viewfinder", "Side view", "3D setup"] as const;
const levels = ["Beginner", "Intermediate", "Professional"] as const;
const distances = (min: number, count: number) => Array.from({ length: count }, (_, n) => (min + n) / 10);
const focusSteps = distances(10, 111);
const subjectSteps = distances(20, 81);
const heights = distances(5, 21);
const limits = {
  aperture: ["f/1.4", "f/22"], focal: ["18 mm", "200 mm"], focus: ["1 m", "12 m"],
  subject: ["2 m", "10 m"], height: ["0.5 m", "2.5 m"], angle: ["−15°", "+15°"],
} satisfies Record<Exclude<keyof Settings, "sensor">, [string, string]>;
const angles = Array.from({ length: 31 }, (_, i) => i - 15);

export default function Studio() {
  const [s, set] = useState<Settings>(initial);
  const [orbitKey, setOrbitKey] = useState(0);
  const [view, setView] = useState<typeof views[number]>("Viewfinder");
  const [level, setLevel] = useState<typeof levels[number]>("Beginner");
  const [grid, setGrid] = useState(false);
  const [points, setPoints] = useState(true);
  const [saved, setSaved] = useState<Settings | null>(null);
  const [split, setSplit] = useState(50);
  const [width, setWidth] = useState(768);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    resize.observe(node);
    return () => resize.disconnect();
  }, []);

  const lens = optics(s);
  const setFocus = (value: number) => set(current => ({ ...current, focus: value }));
  const pull = useFocusPull(s.focus, s.subject, setFocus);
  const focus = (value: number) => { pull.stop(); setFocus(value); };
  const choose = (preset: Settings) => {
    pull.stop();
    set({ ...preset, sensor: s.sensor });
  };
  const reset = () => {
    pull.stop();
    set(initial);
    setOrbitKey(value => value + 1);
    setView("Viewfinder");
    setSaved(null);
    setGrid(false);
    setLevel("Beginner");
    setPoints(true);
    setSplit(50);
  };
  const dial = (key: Exclude<keyof Settings, "sensor">, name: string, values: number[], display: string) => (
    <Dial name={name} position={values.indexOf(s[key])} count={values.length} display={display} limits={limits[key]}
      change={i => {
        pull.stop();
        set(current => ({ ...current, [key]: values[i] }));
      }} />
  );
  const caption = pull.running ? "Moving focus between the hiker and cabin." : view === "3D setup" ? "Drag to orbit. The pale band marks the sharp range on the ground."
    : view === "Side view" ? "Drag the focus plane or select the hiker or cabin."
    : saved ? "Drag the divider to compare the saved frame with the live view."
    : points ? "Select a focus point or play the transition."
    : "Focus points hidden. Use the focus dial to change the sharp range.";
  return (
    <div className="fw-sheet">
      <StudioNav />
      <main>
        <div className="fw-heading">
          <h1>Depth of <em>field.</em></h1>
          <div className="fw-actions">
            <label className="fw-level">Learning level
              <select value={level} onChange={e => setLevel(e.currentTarget.value as typeof level)}>
                {levels.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button type="button" onClick={reset}>Reset</button>
          </div>
        </div>
        <div className="fw-workspace">
          <section className="fw-display" aria-label="Scene">
            <div className="fw-toolbar">
              <div className="fw-tabs" role="group" aria-label="View">
                {views.map(item => <button type="button" key={item} aria-pressed={view === item}
                  onClick={() => { pull.stop(); setView(item); }}>{item}</button>)}
              </div>
              {view === "Viewfinder" && <div className="fw-actions">
                <button type="button" aria-pressed={grid} onClick={() => setGrid(v => !v)}>Grid</button>
                <button type="button" aria-pressed={points} disabled={!!saved} onClick={() => setPoints(v => !v)}>Points</button>
                <button className="fw-light" type="button" onClick={() => { pull.stop(); setSaved(saved ? null : s); setSplit(50); }}>
                  {saved ? "End comparison" : "Save & compare"}
                </button>
              </div>}
            </div>
            <div className="fw-stage" ref={stage} data-moving={pull.running}>
              {view === "Viewfinder" && <Viewfinder settings={s} saved={saved} split={split} setSplit={setSplit}
                grid={grid} markers={points} width={width} focus={focus} />}
              {view === "Side view" && <SideView s={s} focus={focus} />}
              {view === "3D setup" && <Orbit key={orbitKey} s={s} />}
            </div>
            <div className="fw-caption"><p>{caption}</p>
              <span>Hiker: {lens.sharp(s.subject) ? "sharp" : "soft"} · Cabin: {lens.sharp(cabin) ? "sharp" : "soft"}</span>
            </div>
            <div className="fw-quick-focus" role="group" aria-label="Select focus distance">
              <button type="button" aria-pressed={s.focus === s.subject} onClick={() => focus(s.subject)}>
                Hiker · {s.subject.toFixed(1)} m
              </button>
              <button type="button" aria-pressed={s.focus === cabin} onClick={() => focus(cabin)}>Cabin · 12 m</button>
              <button type="button" aria-pressed={pull.running} onClick={() => { setView("Viewfinder"); pull.play(); }}>
                {pull.running ? "Stop" : "Play focus"}
              </button>
            </div>
          </section>
          <section className="fw-controls" aria-label="Camera settings">
            <div className="fw-presets" role="group" aria-label="Presets">
              {Object.entries(presets).map(([name, preset]) => <button type="button" key={name}
                aria-pressed={Object.keys(preset).every(key => key === "sensor" || s[key as keyof Settings] === preset[key as keyof Settings])}
                onClick={() => choose(preset)}>{name}</button>)}
            </div>
            <label className="fw-format">Camera
              <select value={s.sensor} onChange={e => { pull.stop(); set({ ...s, sensor: e.currentTarget.value as Settings["sensor"] }); }}>
                {Object.entries(formats).map(([key, f]) => <option value={key} key={key}>{f.label}</option>)}
              </select>
            </label>
            {dial("aperture", "Aperture", stops, "f/" + s.aperture)}
            {dial("focal", "Focal length", focalLengths, s.focal + " mm")}
            {dial("focus", "Focus distance", focusSteps, s.focus.toFixed(1) + " m")}
            {dial("subject", "Subject distance", subjectSteps, s.subject.toFixed(1) + " m")}
            <details className="fw-position">
              <summary>Camera position</summary>
              {dial("height", "Height", heights, s.height.toFixed(1) + " m")}
              {dial("angle", "Angle", angles, s.angle + "°")}
            </details>
            <div className="fw-live-readout">
              <span>Sharp range</span><output>{metres(lens.near)} – {metres(lens.far)}</output>
            </div>
          </section>
        </div>
        <section className="fw-note">
          <div>
            <h2>{level === "Beginner" ? "Try it." : "Focus range."}</h2>
            {level === "Beginner" ? <p>Choose Portrait with the Sony α6700. Save a frame, then change only the aperture from f/2.8 to f/11. Look at the cabin’s roof. Does it come into focus?</p>
              : <p>Keep the camera still. Increase the focal length, then compare the near and far limits. A longer lens narrows the field of view and reduces depth of field at the same distance.</p>}
          </div>
          <dl>
            <div><dt>Near limit</dt><dd>{metres(lens.near)}</dd></div>
            <div><dt>Far limit</dt><dd>{metres(lens.far)}</dd></div>
            <div><dt>Depth of field</dt><dd>{metres(lens.far - lens.near)}</dd></div>
            {level !== "Beginner" && <div><dt>Horizontal view</dt><dd>{lens.fov.toFixed(1)}°</dd></div>}
            {level === "Professional" && <>
              <div><dt>Hyperfocal</dt><dd>{metres(lens.hyperfocal)}</dd></div>
              <div><dt>Circle of confusion</dt><dd>{formats[s.sensor].coc} mm</dd></div>
            </>}
          </dl>
          <p className="fw-disclosure">The distances use a thin-lens model. The illustration approximates blur and framing, not the output of a specific camera.</p>
        </section>
      </main>
    </div>
  );
}
