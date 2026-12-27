import Image from "next/image";
import { imagePath } from "../../data/images";
import { cabin, clamp, optics, type Settings } from "../../lib/optics/studio";

const valley = imagePath("valley");
const hiker = imagePath("hiker");

function Scene({ settings: s, width, grid, markers, focus }: {
  settings: Settings;
  width: number;
  grid: boolean;
  markers: boolean;
  focus?: (distance: number) => void;
}) {
  const { blur, width: sensor } = optics(s);
  const zoom = s.focal / sensor / 1.5;
  const size = Math.min(410, 100 * s.focal * 1.72 / (s.subject * sensor / 1.5));
  const shift = s.angle * Math.PI / 180;
  const x = 43 - 100 * Math.tan(shift) * s.focal / sensor;
  const y = 41 + (s.height - 1.4) * 9 * zoom;
  const top = y - size * 0.115;
  const cabinX = 50 + 39 * zoom - 100 * Math.tan(shift) * s.focal / sensor * 0.38;
  const cabinY = 50 + 15 * zoom + (s.height - 1.4) * 6 * zoom;
  const backgroundZoom = Math.max(1.08, zoom);
  const offset = (v: number) => clamp(v, -50 * (backgroundZoom - 1), 50 * (backgroundZoom - 1));
  const dx = offset(cabinX - 50 - 39 * backgroundZoom);
  const dy = offset(cabinY - 50 - 15 * backgroundZoom);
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
      <div className="fw-background" style={{ filter: soft(cabin) }}>
        <Image alt="" src={valley} fill unoptimized priority draggable={false}
          style={{ transform: "translate(" + dx + "%," + dy + "%) scale(" + backgroundZoom + ")" }} />
      </div>
      <div className="fw-person" style={{ left: x + "%", top: top + "%", height: size + "%", filter: soft(s.subject) }}>
        <Image src={hiker} width={730} height={1095} alt="" unoptimized priority draggable={false} />
      </div>
      {grid && <div className="fw-thirds" aria-hidden="true" />}
      {markers && focus && <>
        {point(s.subject, x, y, "Hiker")}
        {point(cabin, 50 + (39 * backgroundZoom + dx) * 1.06, 50 + (15 * backgroundZoom + dy) * 1.06, "Cabin")}
      </>}
    </div>
  );
}

export function Viewfinder({ settings, saved, split, setSplit, grid, markers, width, focus }: {
  settings: Settings;
  saved: Settings | null;
  split: number;
  setSplit: (value: number) => void;
  width: number;
  grid: boolean;
  markers: boolean;
  focus: (distance: number) => void;
}) {
  return (
    <div className="fw-photo" role="group" aria-label="Simulated viewfinder: hiker and alpine cabin">
      <Scene settings={settings} width={width} grid={grid} markers={markers && !saved} focus={focus} />
      {saved && <>
        <div className="fw-saved" style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}>
          <Scene settings={saved} width={width} grid={grid} markers={false} />
        </div>
        <div className="fw-divider" style={{ left: split + "%" }} aria-hidden="true"><span>‹ ›</span></div>
        <input type="range" className="fw-wipe" aria-label="Compare saved and live frame" min={0} max={100}
          value={split} onChange={e => setSplit(e.currentTarget.valueAsNumber)} />
      </>}
      <div className="fw-camera-info">
        {saved ? <span>Saved · f/{saved.aperture} · {saved.focal} mm</span> : <span>Live view</span>}
        <span>{saved && "Live · "}f/{settings.aperture} · {settings.focal} mm · {settings.focus.toFixed(1)} m</span>
      </div>
    </div>
  );
}
