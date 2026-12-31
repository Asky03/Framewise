import { ev } from "../../lib/optics/daylight";
import { meter, type Readout, type Shot } from "../../lib/optics/field";

export function Histogram({ reading, shot }: { reading: Readout | null; shot: Shot }) {
  const scale = reading ? Math.max(1, ...reading.bins) : 1;
  const estimate = meter(shot);
  return (
    <div className="fw-field-meter">
      <div>
        <div className="fw-field-line"><span>Brightness</span><strong>{ev(estimate)}</strong></div>
        <div className="fw-field-bars" aria-hidden="true">
          {reading?.bins.map((n, i) => <i key={i} style={{ height: 100 * Math.sqrt(n / scale) + "%" }} />)}
        </div>
        <div className="fw-field-line"><span>Shadows</span><span>Highlights</span></div>
      </div>
      <div className="fw-field-clips">
        <div className="fw-field-line"><span>Near black</span><strong>{reading ? reading.dark.toFixed(1) + "%" : "—"}</strong></div>
        <div className="fw-field-line"><span>Near white</span><strong>{reading ? reading.bright.toFixed(1) + "%" : "—"}</strong></div>
        <p>{estimate > .5 ? "Try a faster shutter or a lower ISO." : estimate < -.5 ?
          "Try a slower shutter or a higher ISO." : "Close to the reference exposure."}</p>
      </div>
    </div>
  );
}
