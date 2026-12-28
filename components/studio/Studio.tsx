"use client";

import { useEffect, useRef, useState } from "react";
import { formats, initial, metres, optics, presets, scenes, type SceneName, type Settings } from "../../lib/optics/studio";
import { fitLens, lenses, limitsFor, type Lens } from "../../lib/optics/gear";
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
const heights = distances(5, 21);
const angles = Array.from({ length: 31 }, (_, i) => i - 15);

export default function Studio() {
  const [s, set] = useState<Settings>(initial);
  const [scene, setScene] = useState<SceneName>("Portrait");
  const [gear, setGear] = useState<Lens>("free");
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
  const shot = scenes[scene];
  const available = limitsFor(gear);
  const close = scene === "Detail";
  const focusSteps = distances(10, Math.round(shot.distance * 10) - 9);
  const subjectSteps = close ? distances(11, 13) : scene === "Street" ? distances(20, 51) : distances(20, 81);
  const setFocus = (value: number) => set(current => ({ ...current, focus: value }));
  const pull = useFocusPull(s.focus, s.subject, shot.distance, setFocus);
  const focus = (value: number) => { pull.stop(); setFocus(value); };
  const choose = (name: SceneName) => {
    pull.stop();
    setScene(name);
    setGear("free");
    set({ ...presets[name], sensor: s.sensor });
    setView("Viewfinder");
    setSaved(null);
    setSplit(50);
  };
  const reset = () => {
    pull.stop();
    set(initial);
    setScene("Portrait");
    setGear("free");
    setOrbitKey(value => value + 1);
    setView("Viewfinder");
    setSaved(null);
    setGrid(false);
    setLevel("Beginner");
    setPoints(true);
    setSplit(50);
  };
  const dial = (key: Exclude<keyof Settings, "sensor">, name: string, values: number[], display: string, unit = " m") => (
    <Dial name={name} position={values.indexOf(s[key])} count={values.length} display={display} limits={[values[0] + unit, values[values.length - 1] + unit]}
      change={i => {
        pull.stop();
        set(current => ({ ...current, [key]: values[i] }));
      }} />
  );
  const caption = pull.running ? "Moving focus between " + shot.subject.toLowerCase() + " and " + shot.back.toLowerCase() + "." : view === "3D setup" ? "Drag to orbit. The pale band marks the sharp range on the ground."
    : view === "Side view" ? "Drag the focus plane or select a distance."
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
              {view === "Viewfinder" && <Viewfinder scene={scene} settings={s} saved={saved} split={split} setSplit={setSplit}
                grid={grid} markers={points} width={width} focus={focus} />}
              {view === "Side view" && <SideView scene={scene} s={s} focus={focus} />}
              {view === "3D setup" && <Orbit scene={scene} key={orbitKey} s={s} />}
            </div>
            <div className="fw-caption"><p>{caption}</p>
              <span>{shot.subject}: {lens.sharp(s.subject) ? "sharp" : "soft"} · {shot.back}: {lens.sharp(shot.distance) ? "sharp" : "soft"}</span>
            </div>
            <div className="fw-quick-focus" role="group" aria-label="Select focus distance">
              <button type="button" aria-pressed={s.focus === s.subject} onClick={() => focus(s.subject)}>
                {shot.subject} · {s.subject.toFixed(1)} m
              </button>
              <button type="button" aria-pressed={s.focus === shot.distance} onClick={() => focus(shot.distance)}>{shot.back} · {shot.distance} m</button>
              <button type="button" aria-pressed={pull.running} onClick={() => { setView("Viewfinder"); pull.play(); }}>
                {pull.running ? "Stop" : "Play focus"}
              </button>
            </div>
          </section>
          <section className="fw-controls" aria-label="Camera settings">
            <div className="fw-presets" role="group" aria-label="Presets">
              {(Object.keys(presets) as SceneName[]).map(name => <button type="button" key={name}
                aria-pressed={scene === name}
                onClick={() => choose(name)}>{name}</button>)}
            </div>
            <label className="fw-format">Camera
              <select value={s.sensor} onChange={e => { pull.stop(); set({ ...s, sensor: e.currentTarget.value as Settings["sensor"] }); }}>
                {Object.entries(formats).map(([key, f]) => <option value={key} key={key}>{f.label}</option>)}
              </select>
            </label>
            <label className="fw-format">Lens
              <select value={gear} onChange={e => {
                const key = e.currentTarget.value as Lens;
                pull.stop();
                setGear(key);
                set(current => fitLens(current, key));
              }}>
                {Object.entries(lenses).map(([key, item]) => <option value={key} key={key}>{item.title}</option>)}
              </select>
            </label>
            <p className="fw-gear-note">{lenses[gear].tip} {Math.round(s.focal * 36 / lens.width)} mm full-frame equivalent.</p>
            <Dial name="Aperture" position={available.aperture.indexOf(s.aperture)} count={available.aperture.length}
              display={"f/" + s.aperture} limits={["f/" + lenses[gear].wide, "f/22"]} change={i => {
                pull.stop();
                set(current => ({ ...current, aperture: available.aperture[i] }));
              }} />
            {available.focal.length === 1
              ? <div className="fw-live-readout"><span>Fixed focal length</span><output>{s.focal + " mm"}</output></div>
              : dial("focal", "Focal length", available.focal, s.focal + " mm", " mm")}
            {dial("focus", "Focus distance", focusSteps, s.focus.toFixed(1) + " m")}
            {dial("subject", "Subject distance", subjectSteps, s.subject.toFixed(1) + " m")}
            <details className="fw-position">
              <summary>Camera position</summary>
              {dial("height", "Height", heights, s.height.toFixed(1) + " m")}
              {dial("angle", "Angle", angles, s.angle + "°", "°")}
            </details>
            <div className="fw-live-readout">
              <span>Sharp range</span><output>{metres(lens.near)} – {metres(lens.far)}</output>
            </div>
          </section>
        </div>
        <section className="fw-note">
          <div>
            <h2>{level === "Beginner" ? "Try it." : "Focus range."}</h2>
            {level === "Beginner" ? <p>{shot.task}</p>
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
          <p className="fw-disclosure">Camera choices model sensor width. Lenses are optical examples, not mount recommendations. Changing scenes resets lens settings and comparison. These photo layers approximate blur and framing. A wider view cannot reveal new detail beyond the original edges.</p>
        </section>
      </main>
    </div>
  );
}
