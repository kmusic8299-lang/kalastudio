"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Sparkles, Music, PenTool, Image as ImageIcon, ShieldCheck } from "lucide-react";

const BG: Record<string, string> = {
  pink: "bg-[#170713] text-pink-50",
  emerald: "bg-[#051612] text-emerald-50",
  gold: "bg-zinc-950 text-zinc-100",
  purple: "bg-[#0d0618] text-purple-50",
  white: "bg-slate-50 text-slate-900",
};

export default function AboutPage() {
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
            <span className="text-xs font-bold uppercase tracking-wider">About Us</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Built for independent creators — Fanqart
          </h1>
          <p className="mt-3 text-sm leading-relaxed opacity-85">
            Fanqart (fanqart.com) is an independent creative marketplace where music producers,
            lyricists, poets, composers, and visual artists share, license, and collaborate on
            original art — without unnecessary friction.
          </p>
          <p className="mt-2 text-sm leading-relaxed opacity-85">
            We believe art isn&apos;t just &quot;work&quot; — it&apos;s expression, craft, and
            identity. Fanqart gives creators one clean space to showcase beats, stems, sample packs,
            lyrics, poetry, cover art, and visualisers while keeping control over their rights and
            licensing.
          </p>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <Music className="mb-2 h-5 w-5 opacity-90" />
            <h2 className="text-sm font-extrabold">Sound &amp; Production</h2>
            <p className="mt-1.5 text-xs leading-relaxed opacity-80">
              Tagged MP3 previews, untagged WAV masters, STEM packs, and royalty-free or exclusive
              tiers built for artists.
            </p>
          </div>

          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <PenTool className="mb-2 h-5 w-5 opacity-90" />
            <h2 className="text-sm font-extrabold">Lyrics &amp; Poetry</h2>
            <p className="mt-1.5 text-xs leading-relaxed opacity-80">
              A dedicated home for original writing, hooks, verses, and reflective poetry ready to
              pair with the right sound.
            </p>
          </div>

          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <ImageIcon className="mb-2 h-5 w-5 opacity-90" />
            <h2 className="text-sm font-extrabold">Visuals &amp; Cover Art</h2>
            <p className="mt-1.5 text-xs leading-relaxed opacity-80">
              1:1 cover art, visualisers, and creative assets designed to give every release its
              own visual identity.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <h2 className="text-sm font-extrabold sm:text-base">Why Fanqart</h2>
            <p className="mt-2 text-xs leading-relaxed opacity-85 sm:text-sm">
              Most platforms force creators into one box. Fanqart brings audio, text, and visuals
              together under one roof with transparent licensing, direct creator-to-buyer
              connections, and a fast, customizable experience that adapts to your style.
            </p>
          </div>

          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 opacity-90" />
              <h2 className="text-sm font-extrabold sm:text-base">Trust &amp; Transparency</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-85 sm:text-sm">
              Every listing requires originality confirmation from the creator, and transactions are
              processed through trusted payment partners. We operate openly with clear{" "}
              <Link href="/terms" className="underline">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline">
                Privacy &amp; Cookies Policy
              </Link>
              .
            </p>
          </div>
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