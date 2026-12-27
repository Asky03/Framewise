import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import OpticalLens from "../components/motion/OpticalLens";
import "../styles/landing.css";

const lessons = [
  {
    number: "01",
    title: "Depth of field",
    description: "Control focus, aperture and subject separation.",
    href: "/learn/depth-of-field",
    available: true,
  },
  {
    number: "02",
    title: "Exposure",
    description: "Understand the relationship between light and time.",
    available: false,
  },
  {
    number: "03",
    title: "Focal length",
    description: "Discover how optics change the way you frame a scene.",
    available: false,
  },
  {
    number: "04",
    title: "Perspective",
    description: "Explore distance, scale and spatial relationships.",
    available: false,
  },
  {
    number: "05",
    title: "Motion",
    description: "Freeze a moment or capture the passage of time.",
    available: false,
  },
  {
    number: "06",
    title: "Lighting",
    description: "Shape a photograph through light and shadow.",
    available: false,
  },
];

export default function HomePage() {
  return (
    <div className="fw-home">
      <header className="fw-nav">
        <Link href="/" className="fw-brand">
          FRAMEWISE<span>.</span>
        </Link>

        <nav aria-label="Main navigation">
          <Link href="/learn">Learn</Link>
          <a href="#heritage">History</a>
          <a href="#equipment">Equipment</a>
        </nav>

        <Link
          href="/learn/depth-of-field"
          className="fw-button fw-button-light"
        >
          Open studio <ArrowUpRight size={16} />
        </Link>
      </header>

      <main>
        <section className="fw-hero">
          <div className="fw-hero-copy">
            <p className="fw-kicker">
              001 / THE ART OF SEEING
            </p>

            <h1>
              Before the
              <br />
              <em>shutter.</em>
            </h1>

            <p className="fw-intro">
              Understand light. Explore optics.
              Make every frame intentional.
            </p>

            <Link
              href="/learn/depth-of-field"
              className="fw-button fw-button-light"
            >
              Enter the laboratory
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <OpticalLens />
        </section>

        <div className="fw-hero-bottom">
          <span>LIGHT / TIME / PERSPECTIVE</span>
          <a href="#heritage">
            Discover the story <ArrowDown size={15} />
          </a>
        </div>

        <section id="heritage" className="fw-heritage">
          <p className="fw-kicker">002 / PHOTOGRAPHIC HERITAGE</p>

          <div className="fw-editorial">
            <h2>
              Every image begins
              <br />
              with <em>light.</em>
            </h2>

            <div>
              <p>
                From the camera obscura to modern digital sensors,
                photography has always been an exploration of light,
                time and human perception.
              </p>

              <p>
                FRAMEWISE brings these principles into an interactive
                laboratory where you can experiment, observe and learn.
              </p>
            </div>
          </div>

          <div className="fw-timeline">
            {[
              ["1820s", "Early photography"],
              ["1888", "Photography for everyone"],
              ["1930s", "The 35mm era"],
              ["1975", "Early digital camera prototype"],
              ["Today", "Computational photography"],
            ].map(([year, title]) => (
              <div key={year}>
                <strong>{year}</strong>
                <p>{title}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="laboratory" className="fw-laboratory">
          <p className="fw-kicker">003 / LEARN BY DOING</p>

          <h2>Not just theory.<br />Real decisions.</h2>

          <div className="fw-lesson-grid">
            {lessons.map((lesson) => (
              <article className="fw-lesson" key={lesson.number}>
                <div className="fw-lesson-top">
                  <span>{lesson.number}</span>
                  <span>
                    {lesson.available ? "AVAILABLE" : "IN DEVELOPMENT"}
                  </span>
                </div>

                <h3>{lesson.title}</h3>
                <p>{lesson.description}</p>

                {lesson.available && lesson.href ? (
                  <Link href={lesson.href}>
                    Start experiment <ArrowUpRight size={17} />
                  </Link>
                ) : (
                  <span className="fw-pending">Coming soon</span>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="equipment" className="fw-equipment">
          <p className="fw-kicker">004 / KNOW YOUR TOOLS</p>

          <h2>Beyond the camera body.</h2>

          <div className="fw-equipment-grid">
            <article>
              <span>01 / CAMERA SYSTEMS</span>
              <h3>The sensor.</h3>
              <p>
                Explore full-frame, APS-C and Micro Four Thirds systems.
                Understand what changes and what stays the same.
              </p>
              <span>Catalog in development</span>
            </article>

            <article>
              <span>02 / OPTICAL SYSTEMS</span>
              <h3>The lens.</h3>
              <p>
                Understand prime lenses, zoom lenses, aperture,
                focal length and optical characteristics.
              </p>
              <span>Catalog in development</span>
            </article>
          </div>
        </section>
      </main>

      <footer className="fw-footer">
        <strong>FRAMEWISE.</strong>
        <p>An independent photography learning laboratory.</p>
        <Link href="/credits">Image credits</Link>
        <Link href="/learn">Explore lessons <ArrowUpRight size={15} /></Link>
      </footer>
    </div>
  );
}
