import Image from "next/image";
import Link from "next/link";
import StudioNav from "../../components/studio/StudioNav";
import { imagePath } from "../../data/images";
import "../../components/studio/studio.css";

export const metadata = { title: "Learn | FRAMEWISE" };
export default function Learn() {
  return (
    <div className="fw-sheet">
      <StudioNav learning />
      <main className="fw-library">
        <h1>Learn by <em>shooting.</em></h1>
        <Link className="fw-entry" href="/learn/depth-of-field">
          <div className="fw-cover">
            <Image src={imagePath("valley")} alt="An alpine lake and a cabin" width={768} height={512}
              unoptimized priority />
          </div>
          <div>
            <h2>Depth of <em>field.</em></h2>
            <p>Keep the hiker sharp. Then bring the cabin into focus without moving the camera.</p>
            <span className="fw-light">Open simulator ↗</span>
          </div>
        </Link>
        <section className="fw-next">
          <h2>Lessons in development</h2>
          <ul>{["Exposure", "Focal length", "Perspective", "Motion blur", "Lighting"].map(x => <li key={x}>{x}</li>)}</ul>
        </section>
      </main>
    </div>
  );
}
