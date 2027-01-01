"use client";

import { useEffect, useRef, useState } from "react";
import { imagePath } from "../../data/images";
import { daylight } from "../../lib/optics/daylight";
import { balance, base, lens, sceneNames, short, streak, type Readout, type Shot } from "../../lib/optics/field";
import { Comparison } from "../studio/Comparison";
import StudioNav from "../studio/StudioNav";
import { focusAt } from "../../lib/optics/fieldFocus";
import { Assignments } from "./Assignments";
import { Targets, FocusReadout } from "./Focus";
import { Controls } from "./Controls";
import { ContactSheet, type Frame } from "./ContactSheet";
import { Histogram } from "./Readout";
import { makePainter } from "./paint";
import "../studio/studio.css";
import "./lighting.css";

export default function Lighting() {
  const [s, set] = useState<Shot>(base);
  const [auto, setAuto] = useState(false);
  const [warnings, setWarnings] = useState(false);
  const [grid, setGrid] = useState(false);
  const [playing, setPlaying] = useState<"day" | "focus" | null>(null);
  const [points, setPoints] = useState(true);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [selected, select] = useState<number | null>(null);
  const [split, setSplit] = useState(50);
  const [reading, setReading] = useState<Readout | null>(null);
  const [failure, setFailure] = useState("");
  const [painter, setPainter] = useState<Awaited<ReturnType<typeof makePainter>> | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const next = useRef(1);
  const animation = useRef<number | null>(null);
  const saved = frames.find(frame => frame.id === selected);
  const lake = s.scene === "Lake";
  const sun = daylight(s);
  const length = sun.direct < .02 ? "Diffuse" : sun.shadow.toFixed(2) + " m";

  useEffect(() => {
    let active = true;
    makePainter(s.scene, imagePath("valley"), imagePath("hiker")).then(draw => {
      if (active) setPainter(() => draw);
    }).catch(() => {
      if (active) setFailure("The scene could not load. Check the local image files and reload.");
    });
    return () => { active = false; };
  }, [s.scene]);

  useEffect(() => {
    if (!canvas.current || !painter) return;
    try {
      setReading(painter(canvas.current, s, warnings));
    } catch {
      setFailure("The browser could not draw this scene. Reload to try again.");
    }
  }, [painter, s, warnings]);

  useEffect(() => () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
  }, []);

  const stop = () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
    setPlaying(null);
  };
  const change = (partial: Partial<Shot>) => {
    stop();
    set(previous => {
      const updated = { ...previous, ...partial };
      return auto ? { ...updated, iso: balance(updated) } : updated;
    });
  };
  const open = (shot: Shot) => {
    stop();
    if (shot.scene !== s.scene) {
      setPainter(null);
      setReading(null);
      setFailure("");
    }
    set(shot);
    setAuto(false);
    select(null);
    setSplit(50);
  };
  const rack = () => {
    if (playing) return stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      change({ focus: focusAt(s, 1) });
      return;
    }
    const start = performance.now();
    let last = -Infinity;
    setPlaying("focus");
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1800));
      if (now - last >= 40 || t === 1) {
        last = now;
        const distance = focusAt(s, t);
        set(prev => prev.focus === distance ? prev : { ...prev, focus: distance });
      }
      if (t < 1) animation.current = requestAnimationFrame(tick);
      else stop();
    };
    animation.current = requestAnimationFrame(tick);
  };
  const play = () => {
    if (playing) return stop();
    const weather = s.rain > 0 || s.fog > 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      change(weather ? { phase: s.phase + .4 } : { elevation: 7, direction: 65 });
      return;
    }
    const start = performance.now();
    let last = -Infinity;
    setPlaying("day");
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      if (now - last >= 48 || elapsed >= 8500) {
        last = now;
        const t = Math.min(1, elapsed / 8500);
        const changes = weather ? { phase: s.phase + elapsed / 1000 } :
          { direction: Math.round(-65 + 130 * t), elevation: Math.round(15 - 8 * t + 49 * Math.sin(Math.PI * t)) };
        const updated = { ...s, ...changes };
        set(auto ? { ...updated, iso: balance(updated) } : updated);
      }
      if (elapsed < 8500) animation.current = requestAnimationFrame(tick);
      else stop();
    };
    animation.current = requestAnimationFrame(tick);
  };
  const pick = (item: Frame) => {
    stop();
    setSplit(50);
    select(item.id === selected ? null : item.id);
  };
  const capture = () => {
    if (!painter || failure || frames.length >= 6) return;
    stop();
    try {
      const raw = document.createElement("canvas");
      raw.width = 768;
      raw.height = 512;
      painter(raw, s, false);
      const item = { id: next.current++, shot: s, png: raw.toDataURL("image/png") };
      setFrames([...frames, item]);
      pick(item);
    } catch {
      setFailure("This shot could not be saved. Reload the scene to try again.");
    }
  };
  const toggleAuto = () => {
    stop();
    if (!auto) set({ ...s, iso: balance(s) });
    setAuto(!auto);
  };

  return (
    <div className="fw-sheet fw-daylight">
      <StudioNav page="learn" />
      <main>
        <div className="fw-heading">
          <h1>Field <em>studio.</em></h1>
          <div className="fw-actions">
            {sceneNames.map(name => <button key={name} type="button" aria-pressed={s.scene === name}
              onClick={() => { if (s.scene !== name) open(name === "Lake" ? base : lens); }}>{name}</button>)}
            <button type="button" onClick={() => { open(lake ? base : lens); setWarnings(false); setGrid(false); setPoints(true); }}>Reset</button>
          </div>
        </div>
        <div className="fw-workspace">
          <section className="fw-display" aria-label="Viewfinder">
            <div className="fw-toolbar">
              {lake && <button type="button" disabled={!painter || playing === "focus"} onClick={play}>
                {playing === "day" ? "Stop" : s.rain || s.fog ? "Play weather" : "Play daylight"}
              </button>}
              <button type="button" disabled={!painter || playing === "day"} onClick={rack}>
                {playing === "focus" ? "Stop focus" : "Pull focus"}
              </button>
              <button type="button" aria-pressed={points} onClick={() => setPoints(!points)}>Points</button>
              <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>Grid</button>
              <button type="button" aria-pressed={warnings} onClick={() => setWarnings(!warnings)}>Warnings</button>
              {saved && <button type="button" onClick={() => select(null)}>End comparison</button>}
              <button type="button" className="fw-light" disabled={!painter || !!failure || frames.length >= 6}
                onClick={capture}>{frames.length >= 6 ? "Sheet full" : "Save & compare"}</button>
            </div>
            <div className="fw-stage">
              <div className="fw-photo">
                <div className="fw-day-frame">
                  <canvas ref={canvas} width={768} height={512} role="img"
                    aria-label={(lake ? "Hiker at the lake" : "Camera lens on a dark table") + ". " + short(s)} />
                  {(!painter || failure) && <p role="status">{failure || "Loading scene…"}</p>}
                </div>
                {grid && <div className="fw-thirds" aria-hidden="true" />}
                {points && !saved && <Targets shot={s} onFocus={focus => change({ focus })} />}
                {saved && <Comparison split={split} setSplit={setSplit}>
                  <div className="fw-field-saved" role="img" aria-label={"Saved frame " + saved.id}
                    style={{ backgroundImage: "url(" + saved.png + ")" }} />
                </Comparison>}
                <div className="fw-camera-info">
                  {saved && <span>Shot {saved.id} · {short(saved.shot)}</span>}
                  <span>{saved && "Live · "}{short(s)}</span>
                </div>
              </div>
            </div>
            <div className="fw-caption">
              <p>{saved ? "Drag the divider. Saved left, live right." : warnings ? "Blue: near black. Red: near white." :
                lake ? "Try Rain, then change the shutter speed." : "Move the light across the glass."}</p>
              <span>{lake ? (s.rain ? "Rain trail: " + streak(s).toFixed(1) + " px" : "Shadow: " + length)
                : "Light: " + s.power + "% · Fill: " + s.fill + "%"}</span>
            </div>
            <FocusReadout shot={s} />
            <Histogram reading={reading} shot={s} />
          </section>
          <div className="fw-field-panel">
            <Assignments shot={s} openScene={scene => open(scene === "Lake" ? base : lens)} ready={!!painter && !failure && !playing} />
            <Controls s={s} change={change} auto={auto} toggle={toggleAuto} />
          </div>
        </div>
        {frames.length > 0 && <ContactSheet frames={frames} selected={selected} pick={pick}
          restore={frame => open(frame.shot)} remove={frame => {
            setFrames(frames.filter(f => f.id !== frame.id));
            if (selected === frame.id) select(null);
          }} />}
        <section className="fw-note">
          <div>
            <h2>{lake ? "Freeze the rain." : "Shape a reflection."}</h2>
            <p>{lake ? "Choose Rain and switch on Auto ISO. Save a frame at 1/30 s, then try 1/500 s. Watch the streaks shorten. If the shot gets dark, open the aperture to f/2." :
              "Save the Left setup. Switch to Right and watch the rim of the glass. Increase Fill light to soften the contrast on the barrel."}</p>
          </div>
          <div>
            <h2>Read the light.</h2>
            <p>Use Warnings to spot pixels near black or white. The histogram shows the live image, not the saved frame. Auto ISO chooses the closest available setting, so it may run out of range.</p>
          </div>
          <p className="fw-disclosure">The lake uses the existing generated images, a 1.72 m subject and simulated weather. The lens blends three original Blender renders. Framing crops the image. Focus uses two depth layers, not a full 3D scan. The sharp range is calculated from the lens, sensor and focus distance. The blur is a visual approximation. Brightness and noise are approximations. PNGs are 768 × 512 without guides or warnings.</p>
        </section>
      </main>
    </div>
  );
}
