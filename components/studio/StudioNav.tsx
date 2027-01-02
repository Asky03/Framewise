import Link from "next/link";

type Page = "optics" | "learn" | "depth" | "exposure" | "composition";
export default function StudioNav({ page = "depth" }: { page?: Page }) {
  return (
    <nav aria-label="Framewise" className="fw-nav">
      <Link className="fw-wordmark" href="/">FRAMEWISE.</Link>
      <Link href="/">Home</Link>
      <Link href="/learn" aria-current={page === "learn" ? "page" : undefined}>Learn</Link>
      {page !== "composition" && page !== "learn" && page !== "optics" && <Link href="/learn/composition">Composition</Link>}
      <Link href="/credits">Credits</Link>
      <Link href={page === "depth" ? "/learn/exposure" : "/learn/depth-of-field"} className="fw-light">
        {page === "depth" ? "Exposure ↗" : page === "learn" ? "Open studio" : "Depth of field ↗"}
      </Link>
    </nav>
  );
}
