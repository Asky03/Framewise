import Link from "next/link";
import StudioNav from "../components/studio/StudioNav";
import "../components/studio/studio.css";

export default function NotFound() {
  return <div className="fw-sheet">
    <StudioNav />
    <main className="fw-library">
      <h1>Page not <em>found.</em></h1>
      <Link className="fw-light" href="/">Return home</Link>
    </main>
  </div>;
}
