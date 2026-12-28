import Image from "next/image";
import { imagePath } from "../../data/images";
import { exposure, type ExposureSettings } from "../../lib/optics/exposureStudio";

const cyclist = imagePath("cyclist");
const grain = imagePath("grain");
const samples = Array.from({ length: 13 }, (_, i) => i);

export function StreetFrame({ settings, grid }: { settings: ExposureSettings; grid: boolean }) {
  const { subject, background, brightness } = exposure(settings);
  const travel = Math.max(subject, background);
  // A short horizontal exposure trail. The rider region is approximated
  // with a feathered mask, not a separately photographed moving subject.
  const moving = travel > 1.5;
  return (
    <div className="fw-scene fw-street" style={{ filter: "brightness(" + brightness + ")" }}>
      <Image src={cyclist} alt="" fill unoptimized priority draggable={false} />
      {moving && <div className={settings.pan ? "fw-pan" : "fw-trail"} aria-hidden="true">
        {samples.map(i => <Image key={i} src={cyclist} alt="" fill unoptimized draggable={false}
          style={{ opacity: 1 / (i + 1), transform: "translateX(" + ((i / 12 - 0.5) * travel / 7.68) + "%)" }} />)}
      </div>}
      {settings.pan && moving && <div className="fw-rider">
        <Image src={cyclist} alt="" fill unoptimized draggable={false} />
      </div>}
      <div aria-hidden="true" className="fw-grain" style={{ backgroundImage: "url(" + grain + ")",
        opacity: Math.log2(settings.iso / 100) * 0.045 }} />
      {grid && <div className="fw-thirds" aria-hidden="true" />}
    </div>
  );
}
