import type { ReactNode } from "react";

export function Comparison({ split, setSplit, children }: {
  split: number;
  setSplit: (value: number) => void;
  children: ReactNode;
}) {
  return (
    <>
      <div className="fw-saved" style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}>{children}</div>
      <div className="fw-divider" style={{ left: split + "%" }} aria-hidden="true"><span>Drag</span></div>
      <input type="range" className="fw-wipe" aria-label="Compare saved and live frame" min={0} max={100}
        aria-valuetext={split + "% saved, " + (100 - split) + "% live"} value={split}
        onChange={e => setSplit(e.currentTarget.valueAsNumber)} />
    </>
  );
}
