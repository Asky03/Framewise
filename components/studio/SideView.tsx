import { clamp, metres, optics, scenes, type SceneName, type Settings } from "../../lib/optics/studio";

export function SideView({ scene, s, focus }: { scene: SceneName; s: Settings; focus: (value: number) => void }) {
  const { near, far, fov } = optics(s);
  const shot = scenes[scene];
  const distance = shot.distance;
  const marks = scene === "Detail" ? [0, 0.5, 1, 1.5, 2, 2.6] : scene === "Street" ? [0, 2, 4, 6, 8] : [0, 2, 4, 6, 8, 10, 12];
  const left = 8;
  const scale = 84 / distance;
  const x = (z: number) => left + z * scale;
  const end = x(Math.min(distance, far));
  return (
    <div className="fw-side">
      <div className="fw-graph" role="group" aria-label="Side view, distances from the camera">
        <div className="fw-cone" aria-hidden="true" style={{ height: clamp(fov * 1.35, 8, 82) + "%" }} />
        <div className="fw-band" style={{ left: x(near) + "%", width: (end - x(near)) + "%" }} />
        <div className="fw-plane" style={{ left: x(s.focus) + "%" }} />
        <div className="fw-axis" />
        <span className="fw-camera" style={{ left: left + "%" }}>Camera</span>
        <button type="button" className="fw-person-pin" style={{ left: x(s.subject) + "%" }}
          onClick={() => focus(s.subject)}>{shot.subject}</button>
        <button type="button" className="fw-cabin-pin" style={{ left: x(distance) + "%" }}
          onClick={() => focus(distance)}>{shot.back}</button>
        {marks.map(n => <span className="fw-meter" key={n} style={{ left: x(n) + "%" }}>{n} m</span>)}
        <input style={{ left: "calc(" + x(1) + "% - 8px)", width: "calc(" + (84 - scale) + "% + 16px)" }} className="fw-plane-control" type="range" aria-label="Move focus plane" min={1} max={distance} step={0.1}
          aria-valuetext={metres(s.focus)} value={s.focus}
          onChange={e => focus(e.currentTarget.valueAsNumber)} />
      </div>
      <div className="fw-legend">
        <span>Focus plane: {metres(s.focus)}</span>
        <span>Sharp range: {metres(near)} – {metres(far)}</span>
      </div>
    </div>
  );
}
