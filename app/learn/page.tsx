import Image from "next/image";
import Link from "next/link";
import StudioNav from "../../components/studio/StudioNav";
import { imagePath } from "../../data/images";
import "../../components/studio/studio.css";

export const metadata = { title: "Learn | FRAMEWISE" };
const lessons = [
  { path: "depth-of-field", title: "Depth of", word: "field.", image: "valley", alt: "Alpine lake and cabin",
    exercise: "Keep the hiker sharp. Then bring the cabin into focus without moving the camera." },
  { path: "exposure", title: "Light and", word: "motion.", image: "cyclist", alt: "Cyclist passing a sunlit wall",
    exercise: "Freeze a moving cyclist. Balance shutter speed, aperture and ISO without losing the light." },
  { path: "composition", title: "The art of", word: "framing.", image: "portrait", alt: "Photographer looking across the sea",
    exercise: "Place a subject on the thirds, frame a peak and follow a shoreline. Compare your crop with the original." },
  { path: "lighting", title: "Field", word: "studio.", image: "valley", alt: "Mountain lake in low sunlight",
    exercise: "Pull focus from the hiker to the cabin. Freeze the rain, shape a reflection and check your shots against four assignments." },
];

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
