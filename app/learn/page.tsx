import Image from "next/image";
import Link from "next/link";
import StudioNav from "../../components/studio/StudioNav";
import { imagePath } from "../../data/images";
import "../../components/studio/studio.css";

import { lessons } from "../../lib/atlas";

export const metadata = { title: "Learn | FRAMEWISE" };

export default function Learn() {
  return (
    <div className="fw-sheet">
      <StudioNav page="learn" />
      <main className="fw-library">
        <h1>Learn by <em>shooting.</em></h1>
        {lessons.map(item => <Link key={item.path} className="fw-entry" href={"/learn/" + item.path}>
          <div className="fw-cover">
            <Image src={imagePath(item.image)} alt={item.alt} width={768} height={512}
              unoptimized priority={item.path === "depth-of-field"} />
          </div>
          <div>
            <h2>{item.title} <em>{item.word}</em></h2>
            <p>{item.exercise}</p>
            <span className="fw-light">Open simulator ↗</span>
          </div>
        </Link>)}
        <p className="fw-asset-note">
          These scenes use AI-generated illustrations, a procedural grain texture and original Blender renders.
          The software license does not by itself grant reuse rights for the images. <Link href="/credits">Image credits</Link>
        </p>
      </main>
    </div>
  );
}
