import { fieldFocus, framing } from "../../lib/optics/fieldFocus";
import { metres } from "../../lib/optics/studio";
import type { Shot } from "../../lib/optics/field";

export function Targets({ shot, onFocus }: { shot: Shot; onFocus: (distance: number) => void }) {
  const focus = fieldFocus(shot);
  const box = framing(shot);
  return (
    <>
      {[focus.near, focus.far].map(target => {
        const x = (target.x - box.x) / box.width * 100;
        const y = (target.y - box.y) / box.height * 100;
        if (x < 4 || x > 96 || y < 5 || y > 95) return null;
        return <button type="button" className="fw-point" key={target.name}
          aria-label={"Focus on " + target.name} aria-pressed={shot.focus === target.distance}
          style={{ left: x + "%", top: y + "%" }} onClick={() => onFocus(target.distance)}>
          <span>{target.name}</span>
        </button>;
      })}
    </>
  );
}

export function FocusReadout({ shot }: { shot: Shot }) {
  const focus = fieldFocus(shot);
  return (
    <div className="fw-field-sharp">
      <span>Sharp range: {metres(focus.range.near)} – {metres(focus.range.far)}</span>
      <span>{focus.near.name}: {focus.nearSharp ? "sharp" : "soft"}</span>
      <span>{focus.far.name}: {focus.farSharp ? "sharp" : "soft"}</span>
      <span>Lens: {focus.focal.toFixed(1)} mm</span>
    </div>
  );
}
