"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";

const BG: Record<string, string> = {
  pink: "bg-[#170713] text-pink-50",
  emerald: "bg-[#051612] text-emerald-50",
  gold: "bg-zinc-950 text-zinc-100",
  purple: "bg-[#0d0618] text-purple-50",
  white: "bg-slate-50 text-slate-900",
};

const SOCIALS = [
  {
    name: "Instagram",
    handle: "@fanqart",
    url: "https://www.instagram.com/fanqart?utm_source=qr&gwpx=MWdpNXVzMGEyOWpxYw==",
    desc: "Updates, featured art, and creator highlights.",
    badge: "IG",
  },
  {
    name: "YouTube",
    handle: "@fanqart",
    url: "https://youtube.com/@fanqart?si=hw53blks-NJsLnoa",
    desc: "Releases, previews, and platform showcases.",
    badge: "YT",
  },
  {
    name: "Facebook",
    handle: "Fanqart",
    url: "https://www.facebook.com/share/1DxNCzi6ir/",
    desc: "Community posts, announcements, and drops.",
    badge: "FB",
  },
  {
    name: "X (Twitter)",
    handle: "@Fanqart",
    url: "https://x.com/Fanqart",
    desc: "Quick updates, conversations, and news.",
    badge: "𝕏",
  },
];

export default function FollowPage() {
  const [t, setT] = useState("pink");

  useEffect(() => {
    const sync = () => {
      const saved =
        localStorage.getItem("fanqart_theme") ||
        localStorage.getItem("kstudio_theme") ||
        document.documentElement.dataset.theme ||
        "pink";
      const key = saved in BG ? saved : "pink";
      setT(key);
      document.documentElement.dataset.theme = key;
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <main className={`min-h-screen transition-colors duration-300 ${BG[t] || BG.pink}`}>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold opacity-80 hover:opacity-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Fanqart</span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold opacity-80">
            <Link href="/about" className="underline hover:opacity-100">
              About
            </Link>
            <Link href="/contact" className="underline hover:opacity-100">
              Contact
            </Link>
            <Link href="/terms" className="underline hover:opacity-100">
              Terms
            </Link>
            <Link href="/privacy" className="underline hover:opacity-100">
              Privacy
            </Link>
          </div>
        </div>

        <header className="mb-8 rounded-2xl border border-current/15 bg-black/15 p-6 sm:p-8">
          <div className="flex items-center gap-2 opacity-80">
            <Sparkles className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Follow Us</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Connect with Fanqart
          </h1>
          <p className="mt-3 text-sm leading-relaxed opacity-85">
            Stay in the loop with new drops, creator spotlights, and platform updates across our
            official channels.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-4 rounded-2xl border border-current/15 bg-black/15 p-5 transition hover:border-current/40 hover:bg-black/25"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-current/15 bg-black/20">
                  <span className="text-xs font-black tracking-wider">{s.badge}</span>
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">{s.name}</h2>
                  <p className="text-xs font-semibold opacity-70">{s.handle}</p>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-80">{s.desc}</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 opacity-60 transition group-hover:opacity-100" />
            </a>
          ))}
        </section>

        <footer className="mt-8 rounded-2xl border border-current/15 bg-black/15 p-5 text-xs opacity-75">
          <p className="font-semibold opacity-100">Fanqart — Operated by Krishna Kumar Prajapati</p>
          <p className="mt-1">
            Mahoba, Uttar Pradesh, India • Email:{" "}
            <a href="mailto:fanqartt@gmail.com" className="underline">
              fanqartt@gmail.com
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}