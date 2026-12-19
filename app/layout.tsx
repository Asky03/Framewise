
import type { Metadata } from "next";

import "@/styles/tokens.css";
import "@/app/globals.css";
import "@/styles/landing.css";

export const metadata: Metadata = {
  title: {
    default: "FRAMEWISE — The Art of Seeing",
    template: "%s | FRAMEWISE",
  },

  description:
    "An independent interactive photography laboratory exploring light, optics, camera systems and visual storytelling.",

  applicationName: "FRAMEWISE",

  keywords: [
    "photography",
    "photography education",
    "camera simulator",
    "depth of field",
    "optics",
    "camera lenses",
    "interactive learning",
  ],

  openGraph: {
    title: "FRAMEWISE — The Art of Seeing",
    description:
      "Understand photography through interactive experiments.",
    type: "website",
    siteName: "FRAMEWISE",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
