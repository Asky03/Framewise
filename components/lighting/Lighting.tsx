"use client";

import { useEffect, useRef, useState } from "react";
import { imagePath } from "../../data/images";
import { bearing, daylight, ev, presets, type Daylight } from "../../lib/optics/daylight";
import { Dial } from "../studio/Dial";
import { Comparison } from "../studio/Comparison";
import StudioNav from "../studio/StudioNav";
import { makePainter } from "./paint";
import "../studio/studio.css";
import "./lighting.css";

const keys = Object.keys(presets) as (keyof typeof presets)[];
const label = (s: Daylight) => s.elevation + "° · " + bearing(s.direction) + " · " + ev(s.exposure);

function Frame({ settings }: { settings: Daylight }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paint, setPaint] = useState<Awaited<ReturnType<typeof makePainter>> | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    makePainter(imagePath("valley"), imagePath("hiker")).then(result => {
      if (active) setPaint(() => result);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!paint || !canvas.current) return;
    paint(canvas.current, settings);
  }, [paint, settings]);
  return (
    <div className="fw-day-frame">
      <canvas ref={canvas} width={768} height={512} role="img"
        aria-label={"Hiker at the lake. Sun: " + label(settings) + ". Clouds: " + settings.clouds + "%."} />
      {!paint && <p role="status">{error ? "Unable to load the scene. Check the local images and reload." : "Loading the lake scene…"}</p>}
    </div>
  );
}

export default function Lighting() {
  const [s, set] = useState<Daylight>(presets.Morning);
  const [saved, setSaved] = useState<Daylight | null>(null);
  const [split, setSplit] = useState(50);
  const [running, setRunning] = useState(false);
  const animation = useRef<number | null>(null);
  useEffect(() => () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
  }, []);
  const sun = daylight(s);
  const stop = () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
    setRunning(false);
  };
  const change = (partial: Partial<Daylight>) => {
    stop();
    set(current => ({ ...current, ...partial }));
  };
  const reset = () => {
    stop();
    set(presets.Morning);
    setSaved(null);
    setSplit(50);
  };
  const play = () => {
    if (running) return stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      change({ elevation: 7, direction: 65 });
      return;
    }
    const start = performance.now();
    setRunning(true);
    let last = -Infinity;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 8500));
      if (t < 1 && now - last < 32) {
        animation.current = requestAnimationFrame(tick);
        return;
      }
      last = now;
      set(current => ({
        ...current,
        direction: Math.round(-65 + 130 * t),
        elevation: Math.round(15 - 8 * t + 49 * Math.sin(Math.PI * t)),
      }));
      if (t < 1) animation.current = requestAnimationFrame(tick);
      else stop();
    };
    animation.current = requestAnimationFrame(tick);
  };
  const length = sun.direct < .02 ? "Diffuse" : sun.shadow.toFixed(2) + " m";
  return (
    <div className="fw-sheet fw-daylight">
      <StudioNav page="learn" />
      <main>
        <div className="fw-heading">
          <h1>Light and <em>atmosphere.</em></h1>
          <button type="button" onClick={reset}>Reset</button>
        </div>
        <div className="fw-workspace">
          <section className="fw-display" aria-label="Lake view">
            <div className="fw-toolbar">
              <button type="button" aria-pressed={running} onClick={play}>{running ? "Stop" : "Play daylight"}</button>
              <button type="button" className="fw-light" onClick={() => {
                stop();
                setSaved(saved ? null : s);
                setSplit(50);
              }}>{saved ? "End comparison" : "Save & compare"}</button>
            </div>
            <div className="fw-stage">
              <div className="fw-photo">
                <Frame settings={s} />
                {saved && <Comparison split={split} setSplit={setSplit}><Frame settings={saved} /></Comparison>}
                <div className="fw-camera-info">
                  <span>{saved ? "Saved · " + label(saved) : "Live view"}</span>
                  <span>{saved && "Live · "}{label(s)}</span>
                </div>
              </div>
            </div>
            <div className="fw-caption">
              <p>{saved ? "Drag the divider to compare the two shots." : "Watch the edge of the shadow and the light on the jacket."}</p>
              <span>Shadow: {length}</span>
            </div>
          </section>
          <section className="fw-controls" aria-label="Light settings">
            <div className="fw-presets" role="group" aria-label="Daylight presets">
              {keys.map(key => {
                const p = presets[key];
                return <button type="button" key={key} onClick={() => change(p)}
                  aria-pressed={p.elevation === s.elevation && p.direction === s.direction && p.clouds === s.clouds && p.exposure === s.exposure}>
                  {key}
                </button>;
              })}
            </div>
            <Dial name="Sun height" position={s.elevation - 5} count={76} display={s.elevation + "°"}
              limits={["5°", "80°"]} change={i => change({ elevation: i + 5 })} />
            <Dial name="Sun direction" position={s.direction + 85} count={171} display={bearing(s.direction)}
              limits={["Left", "Right"]} change={i => change({ direction: i - 85 })} />
            <Dial name="Cloud cover" position={s.clouds / 5} count={21} display={s.clouds + "%"}
              limits={["Clear", "Overcast"]} change={i => change({ clouds: i * 5 })} />
            <Dial name="Exposure" position={s.exposure * 2 + 4} count={9} display={ev(s.exposure)}
              limits={["−2 EV", "+2 EV"]} change={i => change({ exposure: (i - 4) / 2 })} />
          </section>
        </div>
        <section className="fw-note">
          <div>
            <h2>Try it.</h2>
            <p>Save Morning, then raise the sun from 15° to 60° without changing exposure. The shadow shortens. Now add clouds and compare the contrast on the jacket.</p>
          </div>
          <dl>
            <div><dt>Sun height</dt><dd>{s.elevation}°</dd></div>
            <div><dt>Ground shadow</dt><dd>{length}</dd></div>
            <div><dt>Direct light</dt><dd>{Math.round(sun.direct * 100)}%</dd></div>
          </dl>
          <p className="fw-disclosure">The shadow length assumes a 1.72 m subject on level ground. The lighting and lake glints are simulated on fixed images, not a full 3D render. The original highlights remain in the images.</p>
        </section>
      </main>
    </div>
  );
}
