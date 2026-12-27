import { useEffect, useId, useRef } from "react";

type Props = {
  name: string;
  position: number;
  count: number;
  display: string;
  change: (position: number) => void;
};

export function Dial({ name, position, count, display, change }: Props) {
  const id = useId();
  const rail = useRef<HTMLInputElement>(null);
  const drag = useRef({ x: 0, start: 0 });
  const update = (v: number) => change(Math.max(0, Math.min(count - 1, v)));

  // Wheel changes a setting only after the user deliberately focuses its scale.
  useEffect(() => {
    const input = rail.current;
    if (!input) return;
    let delta = 0;
    const scroll = (e: WheelEvent) => {
      if (document.activeElement !== input || e.ctrlKey || e.metaKey || !e.deltaY) return;
      e.preventDefault();
      delta += e.deltaY * (e.deltaMode === 0 ? 1 : 36);
      if (Math.abs(delta) < 24) return;
      const next = Number(input.value) - Math.sign(delta);
      delta = 0;
      change(Math.max(0, Math.min(count - 1, next)));
    };
    input.addEventListener("wheel", scroll, { passive: false });
    return () => input.removeEventListener("wheel", scroll);
  }, [change, count]);

  return (
    <div className="fw-dial">
      <label htmlFor={id}>{name}</label>
      <output htmlFor={id}>{display}</output>
      <div className="fw-wheel">
        <button type="button" aria-label={"Decrease " + name} disabled={!position}
          onClick={() => update(position - 1)}>−</button>
        <div className={count > 40 ? "fw-scale fw-fine" : "fw-scale"}>
          <div aria-hidden="true" className="fw-ticks" style={{ transform: "translateX(" + (-position * (count > 40 ? 4 : 9)) + "px)" }} />
          <input ref={rail} type="range" id={id} min={0} max={count - 1} step={1} value={position}
            onPointerDown={e => {
              if (e.button !== 0) return;
              e.preventDefault();
              e.currentTarget.focus({ preventScroll: true });
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, start: position };
            }}
            onPointerMove={e => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const step = count > 40 ? 4 : 9;
              update(drag.current.start + Math.round((e.clientX - drag.current.x) / step));
            }}
            onChange={(e) => update(e.currentTarget.valueAsNumber)} aria-valuetext={display} />
        </div>
        <button type="button" aria-label={"Increase " + name} disabled={position === count - 1}
          onClick={() => update(position + 1)}>+</button>
      </div>
    </div>
  );
}
