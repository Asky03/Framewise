import Link from "next/link";

export default function StudioNav({ learning = false }: { learning?: boolean }) {
  return (
    <nav aria-label="Framewise" className="fw-nav">
      <Link className="fw-wordmark" href="/">FRAMEWISE.</Link>
      <Link href="/learn" aria-current={learning ? "page" : undefined}>Learn</Link>
      <Link href="/credits">Credits</Link>
      <Link href="/learn/depth-of-field" className="fw-light" aria-current={learning ? undefined : "page"}>
        {learning ? "Open studio" : "Studio"}
      </Link>
    </nav>
  );
}
