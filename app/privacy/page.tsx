import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export const metadata = {
  title: "Privacy & Cookies Policy • Fanqart",
  description:
    "Privacy Policy and Cookies Notice for Fanqart (https://fanqart.com).",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Information We Collect",
    body: [
      "Account Data: email address, display name, avatar, bio, and authentication details provided when you register or sign in.",
      "Marketplace & Payment Data: order history, license selections, payout request details (UPI/bank/PAN verification details when withdrawing earnings), and payment processor references. Card, bank, and UPI credentials are processed directly by third-party payment gateways such as Razorpay.",
      "Content & Messages: uploaded Beats, Compositions, Sample Packs, Lyrics, Poetry, Cover Art, Visualisers, stems, and direct messages exchanged on Fanqart.",
    ],
  },
  {
    title: "2. How We Use Information",
    body: [
      "To authenticate accounts, host and deliver Creations, process purchases and Payout Requests, operate direct messaging, prevent fraud or abuse, and provide creator/buyer support.",
      "To record consent preferences and timestamps (such as acceptance of our Terms & Conditions, Privacy Policy, and cookie choices) and maintain basic security logs.",
    ],
  },
  {
    title: "3. Cookies & Local Storage",
    body: [
      "Essential Cookies & Storage: required for sign-in sessions, authentication security, checkout protection, and core marketplace functionality. These remain active.",
      "Preference Storage (Optional): remembers UI settings such as selected theme, followed creators, audio playback state, and saved cookie choices.",
      "Analytics (Optional): helps understand general usage and improve discovery and platform reliability. You can update optional preferences anytime using the Manage Cookie Preferences dialog.",
    ],
  },
  {
    title: "4. Third-Party Services & Sharing",
    body: [
      "We rely on trusted infrastructure providers—such as hosting (Vercel), database and authentication (Supabase), storage, and payment processors (Razorpay)—to run Fanqart. We do not sell your personal information.",
      "We may disclose information where required by applicable Indian law, court orders, fraud investigations, or to enforce our Terms & Conditions.",
    ],
  },
  {
    title: "5. Data Retention & Security",
    body: [
      "We retain account, transaction, and dispute records as long as necessary to operate the Platform, resolve claims, or comply with applicable legal obligations.",
      "While we apply reasonable technical safeguards, no online system can guarantee complete protection against unauthorized access or third-party leaks.",
    ],
  },
  {
    title: "6. Your Choices & Grievance Contact",
    body: [
      "You may update your profile details, adjust optional cookie preferences, or request account deletion by emailing our Grievance Officer (subject to transaction and legal retention requirements).",
      "Grievance Officer: Krishna Kumar Prajapati",
      "Email: fanqartt@gmail.com • Website: https://fanqart.com",
      "Address: Mahoba, Uttar Pradesh, India",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#050b1f] text-slate-100">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Fanqart</span>
          </Link>
          <Link
            href="/terms"
            className="text-xs font-semibold text-sky-400 underline hover:text-sky-300"
          >
            Terms &amp; Conditions
          </Link>
        </div>

        <header className="mb-8 rounded-2xl border border-blue-900/50 bg-[#0b1636] p-6">
          <div className="flex items-center gap-2 text-sky-400">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Privacy &amp; Cookies
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Privacy &amp; Cookies Policy — Fanqart
          </h1>
          <p className="mt-2 text-xs text-slate-400">
            Effective Date: 30 December 2026 • Website: https://fanqart.com •
            Operated by Krishna Kumar Prajapati
          </p>
        </header>

        <div className="space-y-4">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-blue-900/40 bg-[#0b1636]/80 p-5"
            >
              <h2 className="text-sm font-extrabold text-white sm:text-base">
                {sec.title}
              </h2>
              <div className="mt-2 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {sec.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-8 rounded-2xl border border-white/10 bg-black/25 p-5 text-xs text-slate-400">
          Questions or privacy requests? Email{" "}
          <a
            href="mailto:fanqartt@gmail.com"
            className="text-sky-400 underline"
          >
            fanqartt@gmail.com
          </a>{" "}
          • Mahoba, Uttar Pradesh, India
        </footer>
      </div>
    </main>
  );
}