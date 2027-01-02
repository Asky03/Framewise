import Link from "next/link";
import History from "../../components/atlas/History";
import "../../components/atlas/home.css";

export const metadata = { title: "Photography history | FRAMEWISE" };
export default function HistoryPage() {
  return <div className="fa-front">
    <header className="fa-bar fa-wrap">
      <Link className="fa-brand" href="/">FRAMEWISE.</Link>
      <Link href="/">Home</Link><Link href="/learn">Learn</Link>
      <Link className="fa-cta" href="/studio">Open studio ↗</Link>
    </header>
    <main><History standalone /></main>
    <footer className="fa-wrap fa-more"><Link href="/">Home</Link><Link href="/credits">Image credits</Link></footer>
  </div>;
}
