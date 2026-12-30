import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export const metadata = {
  title: "Privacy & Cookies Policy • Fanqart",
  description:
    "Privacy and Cookies Policy for Fanqart (https://fanqart.com).",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Information We Collect",
    body: [
      "Account & Profile Information: Email address, display name, username/handle, profile photo (avatar), bio, authentication identifiers, and consent records (such as Terms and Privacy Policy acceptance timestamps).",
      "Marketplace & Transaction Data: Order history, purchased Creations, license tiers, transaction references, and payout request details (including UPI ID, bank account details, or identity/PAN verification information when a Creator requests a withdrawal). Note: Card, net banking, and UPI payment credentials are processed directly by third-party payment gateways such as Razorpay and are not stored on our servers.",
      "Creative Content & Communications: Beats, Compositions, Sample Packs, Lyrics, Poetry, Cover Art, Visualisers, stems, titles, tags, descriptions, and direct messages or collaboration threads exchanged on Fanqart.",
      "Technical & Usage Information: Device type, browser information, IP address, timestamps, referral URLs, and basic interaction or error logs needed to keep the Platform secure and reliable.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "To create, authenticate, and maintain User accounts.",
      "To host, stream, display, and deliver digital Creations across audio, text, and visual formats.",
      "To process orders, verify payments, prevent fraud/chargebacks, and manage Creator Payout Requests.",
      "To enable direct messaging, collaboration requests, and customer support.",
      "To remember your preferences (such as theme selection, followed creators, and playback state).",
      "To record legal consents and comply with applicable Indian laws, tax rules, or court orders.",
      "To improve Platform performance, discovery, and security.",
    ],
  },
  {
    title: "3. Cookies & Local Storage",
    body: [
      "Essential Cookies & Storage (Always Active): Required for login sessions, account security, authentication tokens, and core checkout/marketplace functionality.",
      "Preference Storage (Optional): Remembers your chosen visual theme, followed artists, audio player preferences, and saved cookie choices.",
      "Analytics (Optional): Helps us understand general traffic patterns and fix technical issues so we can improve the Platform.",
      'You can manage or withdraw optional cookie preferences anytime through the "Manage Cookie Preferences" option on the Platform or via your browser settings. Disabling essential cookies may prevent login or checkout features from working properly.',
    ],
  },
  {
    title: "4. Sharing & Third-Party Services",
    body: [
      "We do not sell, rent, or trade your personal information to third parties. We share information only as needed to run Fanqart with trusted service providers, including:",
      "Hosting & Infrastructure: Vercel (to host and deliver the website).",
      "Database, Authentication & File Storage: Supabase (to manage accounts, listings, messages, and order/payout records).",
      "Payment Processing: Razorpay and supported banking/UPI rails (to process payments, refunds, and settlements).",
      "Legal & Safety Disclosures: Government authorities, courts, or law-enforcement agencies where required by applicable law, valid legal process, copyright/IP claims, or to prevent fraud and protect user safety.",
    ],
  },
  {
    title: "5. Data Retention",
    body: [
      "We retain your personal information, order history, payout records, and consent logs only for as long as needed to provide the Platform, resolve disputes, prevent abuse, and comply with applicable legal, accounting, or tax obligations.",
    ],
  },
  {
    title: "6. Data Security & No Absolute Guarantee",
    body: [
      "We use reasonable technical and administrative safeguards—such as authenticated sessions, access controls, and encrypted connections—to help protect your information. However, no internet platform or electronic storage system can guarantee complete protection against unauthorized access, technical failures, or third-party leaks. You are responsible for keeping your account password confidential and maintaining offline backups of your original master files.",
    ],
  },
  {
    title: "7. Users Under 18 (Minors)",
    body: [
      "Fanqart is intended for users who can enter into binding contracts under applicable law. Where minors (under 18) use the Platform as Creators or Buyers, registration, consent, payouts, and liability must be handled by a parent or legal guardian as outlined in our Terms & Conditions. If we learn that a minor's data has been collected without appropriate guardian consent, we may restrict or delete the account upon verification.",
    ],
  },
  {
    title: "8. Your Rights & Choices",
    body: [
      "Subject to applicable law and transaction/legal retention requirements, you may view and update your profile details inside your account, manage optional cookie and local storage preferences, and request access to, correction of, or deletion of your account and personal data by emailing us at fanqartt@gmail.com.",
    ],
  },
  {
    title: "9. External Links",
    body: [
      "Creator profiles or listings may contain links to third-party platforms (such as YouTube, social media, or streaming services). We are not responsible for the privacy practices or content of external websites.",
    ],
  },
  {
    title: "10. Updates to This Policy",
    body: [
      "We may update this Privacy and Cookies Policy from time to time to reflect new features, payment flows, or legal requirements. Changes take effect once posted on https://fanqart.com with an updated Effective Date. Continued use of Fanqart after updates indicates acknowledgment of the revised policy.",
    ],
  },
  {
    title: "11. Contact & Grievance Officer",
    body: [
      "If you have any questions, privacy requests, or complaints regarding your personal data, please contact:",
      "Grievance Officer: Krishna Kumar Prajapati",
      "Platform: Fanqart (https://fanqart.com)",
      "Email: fanqartt@gmail.com",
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
          <p className="mt-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
            Welcome to Fanqart (&quot;Platform,&quot; &quot;we,&quot;
            &quot;our,&quot; or &quot;us&quot;). We respect your privacy and are
            committed to being transparent about how we collect, use, store,
            share, and protect personal information when you visit
            https://fanqart.com, create an account, upload creative works,
            message other users, or make purchases.
          </p>
          <p className="mt-3 text-xs font-semibold leading-relaxed text-slate-200 sm:text-sm">
            By accessing or using Fanqart, you acknowledge the practices
            described in this Privacy and Cookies Policy. If you do not agree
            with these practices, please discontinue use of the Platform.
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
          Grievance Officer: Krishna Kumar Prajapati • Email:{" "}
          <a
            href="mailto:fanqartt@gmail.com"
            className="text-sky-400 underline"
          >
            fanqartt@gmail.com
          </a>{" "}
          • Address: Mahoba, Uttar Pradesh, India
        </footer>
      </div>
    </main>
  );
}