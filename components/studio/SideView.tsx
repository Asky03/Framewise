import { cabin, clamp, metres, optics, type Settings } from "../../lib/optics/studio";

export function SideView({ s, focus }: { s: Settings; focus: (value: number) => void }) {
  const { near, far, fov } = optics(s);
  const left = 8;
  const scale = 84 / cabin;
  const x = (z: number) => left + z * scale;
  const end = x(Math.min(cabin, far));
  return (
    <div className="fw-side">
      <div className="fw-graph" role="group" aria-label="Side view, distances from the camera">
        <div className="fw-cone" aria-hidden="true" style={{ height: clamp(fov * 1.35, 8, 82) + "%" }} />
        <div className="fw-band" style={{ left: x(near) + "%", width: (end - x(near)) + "%" }} />
        <div className="fw-plane" style={{ left: x(s.focus) + "%" }} />
        <div className="fw-axis" />
        <span className="fw-camera" style={{ left: left + "%" }}>Camera</span>
        <button type="button" className="fw-person-pin" style={{ left: x(s.subject) + "%" }}
          onClick={() => focus(s.subject)}>Hiker</button>
        <button type="button" className="fw-cabin-pin" style={{ left: x(cabin) + "%" }}
          onClick={() => focus(cabin)}>Cabin</button>
        {[0, 2, 4, 6, 8, 10, 12].map(n => <span className="fw-meter" key={n} style={{ left: x(n) + "%" }}>{n} m</span>)}
        <input className="fw-plane-control" type="range" aria-label="Move focus plane" min={1} max={12} step={0.1}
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
