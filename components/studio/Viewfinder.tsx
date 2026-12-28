import Image from "next/image";
import { imagePath } from "../../data/images";
import { clamp, optics, scenes, presets, type SceneName, type Settings } from "../../lib/optics/studio";

import { Comparison } from "./Comparison";

const hiker = imagePath("hiker");

function Scene({ scene, settings: s, width, grid, markers, focus }: {
  scene: SceneName;
  settings: Settings;
  width: number;
  grid: boolean;
  markers: boolean;
  focus?: (distance: number) => void;
}) {
  const { blur, width: sensor } = optics(s);
  const target = scenes[scene];
  const portrait = scene === "Portrait";
  const zoom = s.focal / sensor / (target.focal / 23.3);
  const size = Math.min(410, 100 * s.focal * 1.72 / (s.subject * sensor / 1.5));
  const pan = 100 * Math.tan(s.angle * Math.PI / 180) * s.focal / sensor;
  const x = 50 - 7 * zoom - pan;
  const y = 41 + (s.height - 1.4) * 9 * zoom;
  const top = y - size * 0.115;
  // A single source photograph cannot reveal out-of-frame pixels.
  const scale = clamp(zoom * (portrait ? 1 : 1.16), 1, 5);
  const bound = (v: number) => clamp(v, -50 * (scale - 1), 50 * (scale - 1));
  const dx = bound(-pan - (target.x - 50) * (scale - 1));
  const dy = bound((s.height - 1.4) * 8 * zoom - (target.y - 50) * (scale - 1));
  const at = (v: number, offset: number) => 50 + (v - 50) * scale + offset;
  const subjectScale = clamp(presets[scene].subject / s.subject, 0.45, 1.8);
  const px = at(target.x, dx);
  const py = at(target.y, dy);
  const soft = (z: number) => "blur(" + clamp(blur(z) * width / sensor * 0.46, 0, 22) + "px)";
  const point = (z: number, left: number, top: number, label: string) => {
    if (left < 3 || left > 97 || top < 4 || top > 96) return null;
    return (
      <button type="button" className="fw-point" aria-label={"Focus on " + label}
        aria-pressed={s.focus === z}
        style={{ left: clamp(left, 7, 93) + "%", top: clamp(top, 12, 88) + "%" }}
        onClick={() => focus?.(z)}><span>{label}</span></button>
    );
  };
  return (
    <div className="fw-scene">
      <div className="fw-backplate" style={{ filter: soft(target.distance) }}>
        <Image alt="" src={imagePath(target.image)} fill unoptimized priority draggable={false}
          style={{ transform: "translate(" + dx + "%," + dy + "%) scale(" + scale + ")" }} />
      </div>
      {portrait ? <div className="fw-person" style={{ left: x + "%", top: top + "%", height: size + "%", filter: soft(s.subject) }}>
        <Image src={hiker} width={730} height={1095} alt="" unoptimized priority draggable={false} />
      </div> : <div className="fw-cutout" style={{ filter: soft(s.subject) }}>
        <div className="fw-layer" data-scene={scene} style={{
          transformOrigin: target.x + "% " + target.y + "%",
          transform: "translate(" + (px - target.x) + "%," + (py - target.y) + "%) scale(" + (scene === "Landscape" ? scale : scale * subjectScale) + ")",
        }}>
          <Image alt="" src={imagePath(target.image)} fill unoptimized draggable={false} />
        </div>
      </div>}
      {grid && <div className="fw-thirds" aria-hidden="true" />}
      {markers && focus && <>
        {point(s.subject, portrait ? x : px, portrait ? y : py, target.subject)}
        {point(target.distance, at(target.bx, dx), at(target.by, dy), target.back)}
      </>}
    </div>
  );
}

export function Viewfinder({ scene, settings, saved, split, setSplit, grid, markers, width, focus }: {
  settings: Settings;
  scene: SceneName;
  saved: Settings | null;
  split: number;
  setSplit: (value: number) => void;
  width: number;
  grid: boolean;
  markers: boolean;
  focus: (distance: number) => void;
}) {
  return (
    <div className="fw-photo" role="group" aria-label={scene + " viewfinder"}>
      <Scene scene={scene} settings={settings} width={width} grid={grid} markers={markers && !saved} focus={focus} />
      {saved && <Comparison split={split} setSplit={setSplit}>
        <Scene scene={scene} settings={saved} width={width} grid={grid} markers={false} />
      </Comparison>}
      <div className="fw-camera-info">
        {saved ? <span>Saved · f/{saved.aperture} · {saved.focal} mm · {saved.focus.toFixed(1)} m</span> : <span>Live view</span>}
        <span>{saved && "Live · "}f/{settings.aperture} · {settings.focal} mm · {settings.focus.toFixed(1)} m</span>
      </div>
    </div>
  );
}
