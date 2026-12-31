"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Mail, MapPin, ShieldCheck, MessageSquare, Sparkles } from "lucide-react";

const BG: Record<string, string> = {
  pink: "bg-[#170713] text-pink-50",
  emerald: "bg-[#051612] text-emerald-50",
  gold: "bg-zinc-950 text-zinc-100",
  purple: "bg-[#0d0618] text-purple-50",
  white: "bg-slate-50 text-slate-900",
};

export default function ContactPage() {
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
            <Link href="/follow" className="underline hover:opacity-100">
              Follow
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
            <span className="text-xs font-bold uppercase tracking-wider">Contact Us</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Get in touch with Fanqart
          </h1>
          <p className="mt-3 text-sm leading-relaxed opacity-85">
            Have a question about an order, payout, licensing, or a technical issue? Reach out to
            us directly — we&apos;re here to help.
          </p>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:fanqartt@gmail.com"
            className="group flex items-start gap-4 rounded-2xl border border-current/15 bg-black/15 p-5 transition hover:border-current/40 hover:bg-black/25"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-current/15 bg-black/20">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">Email Support</h2>
              <p className="mt-0.5 text-xs font-semibold underline opacity-90">
                fanqartt@gmail.com
              </p>
              <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                For account help, purchase issues, collaborations, copyright/IP notices, or general
                feedback.
              </p>
            </div>
          </a>

          <div className="flex items-start gap-4 rounded-2xl border border-current/15 bg-black/15 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-current/15 bg-black/20">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">Location</h2>
              <p className="mt-0.5 text-xs font-semibold opacity-90">
                Mahoba, Uttar Pradesh, India
              </p>
              <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                Platform: fanqart.com
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 opacity-90" />
              <h2 className="text-sm font-extrabold sm:text-base">
                What to include in your email
              </h2>
            </div>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-relaxed opacity-85 sm:text-sm">
              <li>Your registered email address or Fanqart handle</li>
              <li>Order ID or Creation link (if related to a purchase or listing)</li>
              <li>A brief description or screenshot of the issue</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-current/15 bg-black/15 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 opacity-90" />
              <h2 className="text-sm font-extrabold sm:text-base">
                Grievance &amp; Legal Contact
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-85 sm:text-sm">
              For privacy requests, takedown/IP complaints, or legal grievances, email our
              Grievance Officer (Krishna Kumar Prajapati) at{" "}
              <a href="mailto:fanqartt@gmail.com" className="underline">
                fanqartt@gmail.com
              </a>
              . You can also review our{" "}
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