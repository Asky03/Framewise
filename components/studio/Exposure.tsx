"use client";

import { useState } from "react";
import { exposure, exposureLabel, exposurePresets, isoSteps, shutterSteps, street, type ExposureSettings } from "../../lib/optics/exposureStudio";
import { stops } from "../../lib/optics/studio";
import { Dial } from "./Dial";
import { Comparison } from "./Comparison";
import { StreetFrame } from "./StreetFrame";
import StudioNav from "./StudioNav";
import "./studio.css";

export default function Exposure({ motion = false }: { motion?: boolean }) {
  const start = motion ? exposurePresets.Pan : street;
  const [s, set] = useState<ExposureSettings>(start);
  const [saved, setSaved] = useState<ExposureSettings | null>(null);
  const [split, setSplit] = useState(50);
  const [grid, setGrid] = useState(false);
  const current = exposure(s);
  const reset = () => {
    set(start);
    setSaved(null);
    setGrid(false);
    setSplit(50);
  };
  const change = (patch: Partial<ExposureSettings>) => set(prev => ({ ...prev, ...patch }));
  const label = (picture: ExposureSettings) => "1/" + picture.speed + " s · f/" + picture.aperture + " · ISO " + picture.iso;
  const tip = motion
    ? s.pan ? "The rider stays sharp while the wall streaks. Try a slower shutter to stretch the trail."
      : current.frozen ? "The fast shutter freezes both. Now try 1/30 s with the camera fixed, then follow the rider."
      : "The fixed camera records the rider’s movement. Select Pan with rider to move the blur to the wall."
    : current.success ? "You froze the rider and kept the brightness. Try a wider aperture and a lower ISO."
    : s.pan ? "Panning follows the rider. Turn it off to freeze both the rider and the wall."
    : !current.frozen ? "Try 1/500 s or faster. Then adjust ISO or aperture to balance the exposure."
    : current.ev < 0 ? "The rider is sharp but the shot is dark. Open the aperture or raise ISO."
    : "The rider is sharp but the shot is bright. Lower ISO or use a smaller aperture.";
  return (
    <div className="fw-sheet">
      <StudioNav page="exposure" />
      <main>
        <div className="fw-heading">
          <h1>{motion ? "Follow the " : "Balance the "}<em>{motion ? "motion." : "exposure."}</em></h1>
          <div className="fw-actions">
            <label className="fw-level">Light
              <select value={s.light} onChange={e => change({ light: Number(e.currentTarget.value) })}>
                <option value={0}>Golden hour</option>
                <option value={-2}>Dusk (−2 EV)</option>
                <option value={2}>Bright sun (+2 EV)</option>
              </select>
            </label>
            <button type="button" onClick={reset}>Reset</button>
          </div>
        </div>
        <div className="fw-workspace">
          <section className="fw-display" aria-label="Street scene">
            <div className="fw-toolbar">
              <div className="fw-tabs" role="group" aria-label="Camera movement">
                <button type="button" aria-pressed={!s.pan} onClick={() => change({ pan: false })}>Fixed camera</button>
                <button type="button" aria-pressed={s.pan} onClick={() => change({ pan: true })}>Pan with rider</button>
              </div>
              <div className="fw-actions">
                <button type="button" aria-pressed={grid} onClick={() => setGrid(v => !v)}>Grid</button>
                <button type="button" className="fw-light" onClick={() => { setSaved(saved ? null : s); setSplit(50); }}>
                  {saved ? "End comparison" : "Save & compare"}
                </button>
              </div>
            </div>
            <div className="fw-stage">
              <div className="fw-photo" role="group" aria-label="Cyclist passing a stone wall">
                <StreetFrame settings={s} grid={grid} />
                {saved && <Comparison split={split} setSplit={setSplit}>
                  <StreetFrame settings={saved} grid={grid} />
                </Comparison>}
                <div className="fw-camera-info">
                  {saved ? <span>Saved · {label(saved)}</span> : <span>Live view</span>}
                  <span>{saved && "Live · "}{label(s)}</span>
                </div>
              </div>
            </div>
            <div className="fw-caption">
              <p>{saved ? "Drag the divider to compare shots." : "Save a frame before changing a setting."}</p>
              <span>{current.frozen ? "Rider sharp" : "Motion blur"} · {exposureLabel(current.ev)}</span>
            </div>
          </section>
          <section className="fw-controls" aria-label="Exposure settings">
            <div className="fw-presets" role="group" aria-label="Exposure presets">
              {Object.entries(exposurePresets).map(([name, preset]) => <button key={name} type="button"
                aria-pressed={s.speed === preset.speed && s.aperture === preset.aperture && s.iso === preset.iso && s.pan === preset.pan}
                onClick={() => change({ ...preset, light: s.light })}>{name}</button>)}
            </div>
            <Dial name="Shutter speed" limits={["1/15 s", "1/2000 s"]} position={shutterSteps.indexOf(s.speed)} count={shutterSteps.length}
              display={"1/" + s.speed + " s"} change={i => change({ speed: shutterSteps[i] })} />
            <Dial name="Aperture" limits={["f/1.4", "f/22"]} position={stops.indexOf(s.aperture)} count={stops.length}
              display={"f/" + s.aperture} change={i => change({ aperture: stops[i] })} />
            <Dial name="ISO" limits={["100", "6400"]} position={isoSteps.indexOf(s.iso)} count={isoSteps.length}
              display={String(s.iso)} change={i => change({ iso: isoSteps[i] })} />
            <div className="fw-meter-box">
              <div className="fw-meter-label">
                <span>Exposure</span><output>{exposureLabel(current.ev)}</output>
              </div>
              <div className="fw-ev" aria-hidden="true"><b style={{ left: (50 + Math.max(-3, Math.min(3, current.ev)) * 100 / 6) + "%" }} /></div>
              <div className="fw-meter-label"><span>−3</span><span>0</span><span>+3</span></div>
            </div>
            <div className="fw-task">
              <h2>{motion ? "Where is the blur?" : current.success ? "Shot achieved." : "Freeze the cyclist."}</h2>
              <p>{tip}</p>
            </div>
          </section>
        </div>
        <section className="fw-note">
          <div>
            <h2>{motion ? "Track the" : "Keep the"} <em>{motion ? "rider." : "light."}</em></h2>
            <p>{motion ? "Save the panning shot at 1/30 s. Select Fixed camera without changing exposure. Drag the divider across the wheel and the wall to compare the direction of blur." : "Start at 1/125 s, f/4 and ISO 200 in golden hour. At 1/500 s the shutter lets in one quarter as much light. Raise ISO to 800 to restore the brightness, then compare the wheels."}</p>
          </div>
          <dl>
            <div><dt>Rider travel</dt><dd>{current.subject.toFixed(1)} px</dd></div>
            <div><dt>Wall travel</dt><dd>{current.background.toFixed(1)} px</dd></div>
            <div><dt>Relative brightness</dt><dd>{exposureLabel(current.ev)}</dd></div>
          </dl>
          <p className="fw-disclosure">Exposure is relative to the golden-hour reference. The trail and grain are illustrative. Travel is measured on the 768 px source image, not your screen.</p>
        </section>
      </main>
    </div>
  );
}
