"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { imagePath } from "../../data/images";

const eras = [
  { date: "1820s", title: "A view from a window", image: "bellows",
    detail: "Nicéphore Niépce used a light-sensitive coating on a metal plate to record a view from his window. The long exposure made the movement of sunlight part of the picture.",
    task: "Try a slower shutter", path: "motion" },
  { date: "1839", title: "A portrait on silver", image: "portrait",
    detail: "The daguerreotype made a single, detailed image on a silver-coated copper plate. Early portrait sitters had to hold still. A moving face could blur even with a stationary camera.",
    task: "Experiment with exposure", path: "exposure" },
  { date: "1888", title: "Photography travels", image: "film",
    detail: "The original Kodak arrived loaded for 100 exposures. Owners sent the camera back for processing. With fewer technical decisions to make, the choice of what to include became central.",
    task: "Choose a frame", path: "composition" },
  { date: "1925", title: "The small camera", image: "prime",
    detail: "The Leica I helped popularize the 24 × 36 mm image on 35 mm film. That frame became the reference for the full-frame comparison photographers still use today.",
    task: "Compare focal lengths", path: "focal-length" },
  { date: "1975", title: "A picture on tape", image: "body",
    detail: "Steven Sasson’s Kodak prototype recorded a 100 × 100 pixel black-and-white image on cassette tape. The sensor could capture a view without film, but the lens still determined what it saw.",
    task: "Compare sensor sizes", path: "focal-length" },
  { date: "Today", title: "One frame, many exposures", image: "valley",
    detail: "Many phones blend several exposures to hold detail in both a bright sky and a dark foreground. Motion between those frames can make the blend more difficult.",
    task: "Explore changing light", path: "lighting" },
] as const;

export default function History({ standalone = false }: { standalone?: boolean }) {
  const [index, set] = useState(0);
  const era = eras[index];
  const Heading = standalone ? "h1" : "h2";
  return <section id="history" className="fa-paper" aria-label="Photography history">
    <div className="fa-wrap fa-section">
      <div className="fa-history-heading">
        <Heading>Every image begins<br />with <em>light.</em></Heading>
        <p>Drag the timeline or choose a year to see how a change in technology shaped the way we take pictures.</p>
      </div>
      <div className="fa-time">
        <button aria-label="Previous era" disabled={index === 0} onClick={() => set(index - 1)}>←</button>
        <input type="range" min={0} max={eras.length - 1} value={index} aria-label="Photography era"
          aria-valuetext={era.date + ": " + era.title} onChange={e => set(Number(e.target.value))} />
        <button aria-label="Next era" disabled={index === eras.length - 1} onClick={() => set(index + 1)}>→</button>
        <div className="fa-years">{eras.map((e,i) => <button key={e.date} aria-pressed={index === i} onClick={() => set(i)}>{e.date}</button>)}</div>
      </div>
      <div className="fa-era">
        <div className="fa-plate">
          <Image key={era.image} src={imagePath(era.image)} alt="" fill unoptimized />
        </div>
        <div><div aria-live="polite" aria-atomic="true">
          <strong>{era.date}</strong><h3>{era.title}</h3><p>{era.detail}</p>
        </div>
          <Link href={"/learn/" + era.path}>{era.task} ↗</Link>
          {!standalone && <Link href="/history">Open timeline →</Link>}
        </div>
      </div>
    </div>
  </section>;
}
