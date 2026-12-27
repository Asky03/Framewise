# Image sources and reuse in FRAMEWISE

The repository's MIT license is for the software and its documentation. No separate
public reuse license is being offered here for the visual assets. Their inclusion
does not label them as CC0, public domain, or freely redistributable by everyone.
This notice does not create copyright where the law does not recognize it.

## What's in the repository

- `public/images/` contains the exact WebP files served by the application.
- `data/imageCredits.json` is the public attribution record. It lists the source,
  credit, role, edits, rights notes, dimensions and SHA-256 for each file.
- `/credits` is the visitor-facing page. `data/images.ts` resolves asset IDs to URLs.
- `npm run check:images` checks the records against the files. This command is available in the full 0.5.1 release.
  If you have the older site, use the patch with -Preview to check hashes. A match is not evidence of ownership or permission.

In this image set, nine illustrations were generated for FRAMEWISE with OpenAI image
generation. The local grain texture was created with ImageMagick. The OpenAI and
ImageMagick links are references to the terms or tool, not sources of stock photos.
The illustrations were cropped, converted to WebP and, for the hiker, cut out from
the background. The preview layers, blur and other effects are simulations.
The equipment illustrations do not depict verified models. The timeline uses
illustrations, not archival evidence. No stock photograph is credited to a
human photographer in this release.

[OpenAI's Terms of Use](https://openai.com/policies/terms-of-use/) explain the
allocation of output rights between the user and OpenAI, subject to applicable law.
This is not a guarantee of copyright protection, uniqueness, or third-party clearance.
When sharing a screenshot, a suitable description is: “FRAMEWISE demonstration
with AI-generated illustrations. Camera settings and optical effects are simulated.”

## Adding your own or a third-party photo

1. Verify permission for website display, adaptations, public repository distribution
   and any intended social-media promotion. A paid license for a site may not
   authorize publishing the image files in a public repository. If unclear, choose
   a different file, or get written permission. Don't rely on a Google Images result,
   a credit, a lack of watermark, or a product page's availability.
2. Check the original photographer's source page, not just a repost. Keep the
   dated terms, permission receipts and any necessary releases privately, outside
   this repository. Check identifiable people, artwork, brands, and editorial-only
   restrictions. Remove private location data before publishing. Do not store
   private receipts, model releases, or signed URLs in the registry.
3. Save a lowercase WebP to `public/images/`. Keep the existing dimensions and
   transparent background for `hiker.webp` when replacing that layer. If using a
   new file, give it a unique ID and connect it to the relevant component.
4. Update the corresponding record in `data/imageCredits.json`, including the
   actual public source, author, title, usage, dimensions, edits and rights.
   For your own photo use `kind: "original"` with your public portfolio or project
   reference. For a third-party asset use `kind: "licensed"` and add `licenseUrl`
   plus `redistribution: "reviewed"` **only after** checking public redistribution.
   Credit the creator as requested. Use HTTPS links to the original page and terms.
   For [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) include required
   attribution, the license link, changes and any required notices. Verify a
   [CC0](https://creativecommons.org/publicdomain/zero/1.0/) dedication at the
   source and still check other rights such as privacy, likeness and trademark.
5. Record the SHA-256 of the final WebP. From the project root in PowerShell:
   `(Get-FileHash -LiteralPath 'public/images/portrait.webp' -Algorithm SHA256).Hash.ToLowerInvariant()`.
   Run the image checks available in your version and review the rendered credit on `/credits`.

These checks cover files under `public/images/`. They do not detect images used
elsewhere, such as external URLs, social posts, personal uploads or README screenshots.
Never put files with uncertain permissions in the public repository history.
