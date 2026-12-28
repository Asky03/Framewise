import { useEffect, useId, useRef } from "react";

type Props = {
  name: string;
  position: number;
  count: number;
  display: string;
  limits: [string, string];
  change: (position: number) => void;
};

export function Dial({ name, position, count, display, limits, change }: Props) {
  const id = useId();
  const rail = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; start: number; step: number; id: number } | null>(null);
  const latest = useRef(change);
  useEffect(() => { latest.current = change; }, [change]);
  const update = (v: number) => change(Math.max(0, Math.min(count - 1, v)));
  const ticks = Array.from({ length: count }, (_, i) => i);

  // One step per wheel notch. Keep trackpad deltas between renders, and let
  // the page scroll at the limits or when the dial isn't deliberately focused.
  useEffect(() => {
    const input = rail.current;
    if (!input) return;
    let delta = 0;
    const reset = () => { delta = 0; };
    const scroll = (e: WheelEvent) => {
      if (document.activeElement !== input || e.ctrlKey || e.metaKey || !e.deltaY || drag.current) return;
      const at = input.valueAsNumber;
      if ((at === 0 && e.deltaY > 0) || (at === count - 1 && e.deltaY < 0)) {
        reset();
        return;
      }
      e.preventDefault();
      delta += e.deltaY * (e.deltaMode === 0 ? 1 : 36);
      if (Math.abs(delta) < 28) return;
      latest.current(at - Math.sign(delta));
      reset();
    };
    input.addEventListener("wheel", scroll, { passive: false });
    input.addEventListener("blur", reset);
    return () => {
      input.removeEventListener("wheel", scroll);
      input.removeEventListener("blur", reset);
    };
  }, [count]);

  return (
    <div className="fw-dial">
      <label htmlFor={id}>{name}</label>
      <output htmlFor={id}>{display}</output>
      <div className="fw-wheel">
        <button type="button" aria-label={"Decrease " + name} disabled={!position}
          onClick={() => update(position - 1)}>−</button>
        <div className="fw-scale">
          <div className="fw-track" aria-hidden="true">
            {ticks.map(n => <i key={n} data-past={n < position} data-current={n === position}
              style={{ left: (100 * n / (count - 1)) + "%" }} />)}
            <b style={{ left: (100 * position / (count - 1)) + "%" }} />
          </div>
          <input ref={rail} type="range" id={id} min={0} max={count - 1} step={1} value={position}
            aria-valuetext={display} onChange={e => update(e.currentTarget.valueAsNumber)}
            onPointerDown={e => {
              if (e.button !== 0 || !e.isPrimary) return;
              e.preventDefault();
              const input = e.currentTarget;
              input.focus({ preventScroll: true });
              input.setPointerCapture(e.pointerId);
              const box = input.getBoundingClientRect();
              const step = Math.max(1, (box.width - 16) / (count - 1));
              const at = Math.max(0, Math.min(count - 1, Math.round((e.clientX - box.left - 8) / step)));
              drag.current = { x: e.clientX, start: at, step, id: e.pointerId };
              update(at);
            }}
            onPointerMove={e => {
              const start = drag.current;
              if (!start || start.id !== e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const next = Math.round(start.start + (e.clientX - start.x) / start.step);
              if (next !== position) update(next);
            }}
            onLostPointerCapture={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }} />
        </div>
        <button type="button" aria-label={"Increase " + name} disabled={position === count - 1}
          onClick={() => update(position + 1)}>+</button>
      </div>
      <div className="fw-limits" aria-hidden="true"><span>{limits[0]}</span><span>{limits[1]}</span></div>
    </div>
  );
}
