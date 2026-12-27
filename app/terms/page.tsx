import Link from "next/link";
import { Sparkles, ArrowLeft, FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#050b1f] text-slate-100">
      {/* Top Header */}
      <nav className="sticky top-0 z-20 border-b border-blue-900/50 bg-[#07112e]/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-sky-400" />
            <span>K Studio</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3.5 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-white/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </nav>

      {/* Content */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-sky-400">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Terms &amp; Data Deletion</h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Effective Date: December 25, 2026 • Platform: K Studio (kstudio-6hp8.vercel.app)
            </p>
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-blue-900/40 bg-[#0b1636] p-6 text-sm leading-relaxed text-slate-300 sm:p-8">
          <div>
            <h2 className="mb-2 text-base font-bold text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing or using K Studio, you agree to these terms. If you do not agree, please
              discontinue use of the platform.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-base font-bold text-white">2. Creator Ownership &amp; Uploads</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>You must own the rights to any beats, lyrics, poetry, cover art, or visualizers you upload.</li>
              <li>You retain ownership of your original works subject to the license tier you grant to buyers.</li>
              <li>Copyright-infringing, abusive, or illegal content may be removed without prior notice.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-base font-bold text-white">3. Licensing, Orders &amp; Refunds</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Digital licenses (WAV, WAV + Stems, Exclusive) grant usage rights strictly as described at checkout.</li>
              <li>Because digital assets cannot be returned once delivered, sales are generally final unless a file is defective or duplicated.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-base font-bold text-white">4. User Data Deletion Instructions</h2>
            <p>
              To delete your creations directly, log in and use the <strong>Edit → Delete</strong>{" "}
              option on your uploaded items. To request full account and personal data deletion
              (including data linked via Google or Facebook Login), send an email from your
              registered email address to the K Studio support email listed in Help &amp; Support
              with the subject <strong>&quot;Account Deletion Request&quot;</strong>. Requests are
              typically processed within 7 days.
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          © 2026 K Studio. All rights reserved.
        </p>
      </section>
    </main>
  );
}