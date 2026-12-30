import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://fanqart.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Fanqart — Let the art come out of you",
    template: "%s | Fanqart",
  },
  description:
    "Discover and license original beats, lyrics, poetry, compositions, cover art, visualizers, and sample packs on Fanqart.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Fanqart",
    title: "Fanqart — Let the art come out of you",
    description:
      "Discover and license original beats, lyrics, poetry, compositions, cover art, visualizers, and sample packs.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Fanqart",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fanqart — Let the art come out of you",
    description:
      "Discover and license original beats, lyrics, poetry, compositions, cover art, visualizers, and sample packs.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `
  try {
    var t = localStorage.getItem("fanqart_theme") || localStorage.getItem("kstudio_theme") || "midnight";
    if (t === "beat22") t = "midnight";
    var valid = ["midnight", "gold", "purple", "pink", "emerald", "white"];
    if (valid.indexOf(t) === -1) t = "midnight";
    document.documentElement.dataset.theme = t;
  } catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="midnight"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}