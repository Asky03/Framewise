"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { imagePath } from "../../data/images";
import { lessons } from "../../lib/atlas";
import { stops } from "../../lib/optics/studio";
import History from "./History";
import "./home.css";

function Engraving({ label, lower = false }: { label: string; lower?: boolean }) {
  return <span className={lower ? "fa-arc fa-lower" : "fa-arc"} aria-hidden="true">
    {Array.from(label, (letter, index) => (
      <span key={index} style={{ transform: "rotate(" + (index - (label.length - 1) / 2) * (lower ? -3.9 : 4.15) + "deg)" }}>
        {letter}
      </span>
    ))}
  </span>;
}

function Lens() {
  const [index, set] = useState(stops.indexOf(2.8));
  const f = stops[index];
  return <div className="fa-optics">
    <div className="fa-lens" aria-hidden="true">
      <div className="fa-glass">
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ transform: "rotate(" + (i * 40 + index * 1.9) + "deg)" }} />)}
        <span className="fa-opening" style={{ width: 52 * 1.4 / f + "%" }} />
      </div>
      <Engraving label="FRAMEWISE OPTICS" />
      <Engraving label={"50 mm / f/" + f} lower />
    </div>
    <div className="fa-control">
      <label htmlFor="fa-aperture">Aperture</label><output htmlFor="fa-aperture">f/{f}</output>
      <input id="fa-aperture" type="range" min={0} max={stops.length - 1} value={index}
        aria-valuetext={"f/" + f} onChange={e => set(Number(e.target.value))} />
      <small>More light</small><small>Less light</small>
    </div>
  </div>;
}

export default function Home() {
  return <div className="fa-front" id="top">
    <header className="fa-bar fa-wrap">
      <Link className="fa-brand" href="/">FRAMEWISE.</Link>
      <nav aria-label="Main">
        <Link href="/" aria-current="page">Home</Link><Link href="/learn">Learn</Link>
        <a href="#history">History</a><a href="#equipment">Equipment</a>
      </nav>
      <Link className="fa-cta" href="/studio">Open studio ↗</Link>
    </header>
    <main>
      <section className="fa-hero fa-wrap">
        <div><h1>Before the<br /><em>shutter.</em></h1>
          <p>Understand light. Explore optics.<br />Make every frame intentional.</p>
          <Link className="fa-cta" href="/learn">Enter the laboratory ↗</Link>
        </div>
        <Lens />
      </section>
      <div className="fa-rail fa-wrap"><span>Light / Time / Perspective</span><a href="#history">Discover the story ↓</a></div>
      <History />
      <section className="fa-wrap fa-section" id="learn">
        <h2>Not just theory.<br />Real decisions.</h2>
        <div className="fa-cards">
          {lessons.slice(0,6).map(item => <Link key={item.path} href={"/learn/" + item.path}>
            <h3>{item.title} {item.word.replace(".", "")}</h3>
            <p>{item.exercise}</p><span>Start experiment ↗</span>
          </Link>)}
        </div>
        <div className="fa-more"><Link href="/learn/composition">Explore composition ↗</Link><Link href="/learn">All lessons →</Link></div>
      </section>
      <section className="fa-paper" id="equipment">
        <div className="fa-wrap fa-section">
          <h2>Beyond the camera body.</h2>
          <div className="fa-tools">
            {[
              ["cameras", "The sensor.", "Compare camera formats at the same focal length.", "body", "Compare cameras"],
              ["lenses", "The lens.", "Try a prime or zoom and see what each one includes.", "prime", "Explore lenses"],
            ].map(([path,title,description,image,action]) => <Link href={"/" + path} key={path}>
              <div><h3>{title}</h3><p>{description}</p><span>{action} ↗</span></div>
              <Image src={imagePath(image)} alt="" width={360} height={360} unoptimized />
            </Link>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="fa-wrap fa-more"><Link href="/">Home ↑</Link><Link href="/credits">Image credits</Link></footer>
  </div>;
}
