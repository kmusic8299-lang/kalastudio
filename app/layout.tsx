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
  process.env.NEXT_PUBLIC_SITE_URL || "https://kalastudio-6hp8.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "K Studio — Let the art come out of you",
    template: "%s | K Studio",
  },
  description:
    "Discover and buy original beats, lyrics, and creative assets directly from independent artists on K Studio.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "K Studio",
    title: "K Studio — Let the art come out of you",
    description:
      "Discover and buy original beats, lyrics, and creative assets directly from independent artists.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "K Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "K Studio — Let the art come out of you",
    description:
      "Discover and buy original beats, lyrics, and creative assets directly from independent artists.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}