"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { imagePath } from "../../data/images";
import { formats, focalLengths } from "../../lib/optics/studio";
import { lenses, limitsFor, type Lens } from "../../lib/optics/gear";
import { project, matchedDistance, type Frame } from "../../lib/optics/framing";
import { Comparison } from "../studio/Comparison";
import { Dial } from "../studio/Dial";
import StudioNav from "../studio/StudioNav";
import "../studio/studio.css";
import "./optics.css";

const modes = {
  cameras: { title: "Camera", word: "systems.", task: "Keep the lens at 35 mm. Switch from full frame to APS-C. The smaller sensor records a narrower angle, but the lens stays at 35 mm." },
  lenses: { title: "The", word: "lens.", task: "Try a 50 mm prime and a 24–70 mm zoom at 50 mm. With the same sensor and position, the framing matches." },
  focal: { title: "Focal", word: "length.", task: "Save the wide frame. Zoom in without moving the camera. Both the hiker and the mountains grow by the same factor." },
  perspective: { title: "Changing", word: "perspective.", task: "Save the first frame, then step back. The camera zooms in to hold the hiker’s size. Compare the mountain peaks behind her." },
};
type Mode = keyof typeof modes;

function Photo({ frame, grid }: { frame: Frame; grid: boolean }) {
  const { person, background } = project(frame);
  return <div className="fw-scene fa-projection">
    <div className="fa-mountains" style={{ transform: "scale(" + background + ")" }}>
      <Image src={imagePath("valley")} alt="" fill unoptimized draggable={false} />
    </div>
    <div className="fa-figure" style={{ height: person + "%" }}>
      <Image src={imagePath("hiker")} alt="" fill unoptimized draggable={false} />
    </div>
    {grid && <div className="fa-thirds" aria-hidden="true" />}
  </div>;
}

const label = (frame: Frame) => frame.focal + " mm · " + frame.distance.toFixed(1) + " m";
const distances = Array.from({ length: 39 }, (_, i) => 1 + i / 2);
const positions = [18, 24, 28, 35, 40, 50, 60, 70, 85, 100, 135];

export default function Optics({ mode }: { mode: Mode }) {
  const perspective = mode === "perspective";
  const initial: Frame = { sensor: "full", focal: mode === "focal" ? 18 : 35, distance: 5 };
  const [frame, set] = useState(initial);
  const [lens, setLens] = useState<Lens>(mode === "lenses" ? "normal" : "free");
  const [saved, setSaved] = useState<Frame | null>(null);
  const [split, setSplit] = useState(50);
  const [grid, setGrid] = useState(false);
  const { angle, equivalent, person } = project(frame);
  const steps = perspective ? positions : lens === "free" ? focalLengths : limitsFor(lens).focal;
  const info = modes[mode];
  const changeLens = (key: Lens) => {
    setLens(key);
    const { low, high } = lenses[key];
    set({ ...frame, focal: Math.min(high, Math.max(low, frame.focal)) });
  };
  const changeFocal = (focal: number) => set({ ...frame, focal, distance: perspective ? matchedDistance(focal) : frame.distance });
  const reset = () => {
    set(initial); setLens(mode === "lenses" ? "normal" : "free"); setSaved(null); setSplit(50); setGrid(false);
  };
  return <div className="fw-sheet">
    <StudioNav page="optics" />
    <main className="fa-optical">
      <div className="fw-heading"><h1>{info.title} <em>{info.word}</em></h1><button onClick={reset}>Reset</button></div>
      <div className="fw-workspace">
        <section className="fw-display" aria-label="Framing preview">
          <div className="fw-toolbar">
            <button aria-pressed={grid} onClick={() => setGrid(!grid)}>Grid</button>
            <button className="fw-light" onClick={() => { setSaved(saved ? null : frame); setSplit(50); }}>
              {saved ? "End comparison" : "Save & compare"}
            </button>
          </div>
          <div className="fw-stage">
            <div className="fw-photo" role="group" aria-label={"Hiker in the valley, " + label(frame)}>
              <Photo frame={frame} grid={grid} />
              {saved && <Comparison split={split} setSplit={setSplit}><Photo frame={saved} grid={grid} /></Comparison>}
            </div>
          </div>
          <div className="fw-caption">
            {saved && <span>Saved: {label(saved)} · {formats[saved.sensor].width} mm sensor</span>}
            <span>Live: {label(frame)} · {formats[frame.sensor].width} mm sensor</span>
          </div>
          <p className="fa-note">Illustrative 3:2 crop. The distant scenery and hiker are separate image layers. Extreme zooms magnify the original pixels.</p>
        </section>
        <section className="fw-controls" aria-label="Optics controls">
          <div className="fa-settings">
            <label>Camera / sensor
              <select value={frame.sensor} onChange={e => set({ ...frame, sensor: e.target.value as Frame["sensor"] })}>
                {Object.entries(formats).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
              </select>
            </label>
            {mode === "lenses" && <label>Lens example
              <select value={lens} onChange={e => changeLens(e.target.value as Lens)}>
                {Object.entries(lenses).filter(([key]) => key !== "free").map(([key, item]) =>
                  <option key={key} value={key}>{item.title}</option>)}
              </select>
            </label>}
            {mode === "lenses" && <p>{lenses[lens].tip} These are optical examples, not mount recommendations.</p>}
            {steps.length > 1 ? <Dial name={perspective ? "Camera distance" : "Focal length"}
              position={steps.indexOf(frame.focal)} count={steps.length} change={i => changeFocal(steps[i])}
              display={perspective ? frame.distance.toFixed(1) + " m" : frame.focal + " mm"}
              limits={perspective ? ["Closer", "Farther"] : [steps[0] + " mm", steps[steps.length - 1] + " mm"]} />
              : <p>Fixed at {frame.focal} mm. Move the camera to reframe.</p>}
            {!perspective && mode !== "focal" && <Dial name="Camera distance" position={distances.indexOf(frame.distance)}
              count={distances.length} change={i => set({ ...frame, distance: distances[i] })}
              display={frame.distance.toFixed(1) + " m"} limits={["1 m", "20 m"]} />}
            <dl>
              <div><dt>Horizontal view</dt><dd>{angle.toFixed(1)}°</dd></div>
              <div><dt>Full-frame equivalent</dt><dd>{equivalent.toFixed(1)} mm</dd></div>
              <div><dt>Subject height</dt><dd>{Math.round(person)}% of frame</dd></div>
            </dl>
            <p>{info.task}</p>
            <Link href={perspective ? "/learn/focal-length" : "/learn/perspective"}>
              {perspective ? "Try a fixed position" : "Try a moving camera"} ↗
            </Link>
          </div>
        </section>
      </div>
    </main>
  </div>;
}
