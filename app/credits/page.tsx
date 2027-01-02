import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { imageCredits, imagePath } from "../../data/images";
import "./credits.css";

export const metadata: Metadata = {
  title: "Image credits",
  description: "Sources, edits and usage notes for the illustrations and textures in Framewise.",
};

export default function Credits() {
  return (
    <article className="credits">
      <h1>Image credits</h1>
      <Link className="credit-link" href="/">← Home</Link>
      <p>
        The artwork in Framewise illustrates photography concepts. It is not evidence of how a particular
        camera performs.
      </p>
      <p>
        The{" "}
        <Link className="credit-link" href="https://github.com/Asky03/Framewise/blob/main/LICENSE">
          MIT license
        </Link>{" "}
        covers the software. Check each image’s terms before reusing it.
      </p>
      <ul className="credit-list">
        {imageCredits.map((asset) => (
          <li key={asset.id}>
            <div className="credit-frame">
              <Image
                src={imagePath(asset.id)}
                alt={asset.title}
                width={asset.width}
                height={asset.height}
                unoptimized
              />
            </div>
            <div className="credit-copy">
              <h2>{asset.title}</h2>
              <p>{asset.usage}</p>
              <p>{asset.credit}.</p>
              <details>
                <summary>Source and file details</summary>
                <p>
                  <code>{asset.file}</code> · {asset.width} × {asset.height} px
                </p>
                <p>{asset.edits}</p>
                <p>{asset.rights}.</p>
                <a href={asset.source} className="credit-link" rel="noreferrer">
                  {asset.sourceLabel}
                </a>
                {asset.licenseUrl && (
                  <>
                    {" "}
                    ·{" "}
                    <a className="credit-link" href={asset.licenseUrl} rel="noreferrer">
                      License
                    </a>
                  </>
                )}
              </details>
            </div>
          </li>
        ))}
      </ul>
      <Link href="/" className="inline-link">
        Back to Framewise
      </Link>
    </article>
  );
}
