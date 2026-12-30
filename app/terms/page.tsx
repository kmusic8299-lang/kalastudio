"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

const BG: Record<string, string> = {
  pink: "bg-[#170713] text-pink-50",
  emerald: "bg-[#051612] text-emerald-50",
  gold: "bg-zinc-950 text-zinc-100",
  purple: "bg-[#0d0618] text-purple-50",
  white: "bg-slate-50 text-slate-900",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Definitions",
    body: [
      '"Affiliates" means entities, officers, directors, employees, contractors, agents, and partners controlled by, controlling, or under common control with Fanqart.',
      '"Creations" means digital creative works listed on the Platform, including Beats, Compositions, Sample Packs, Lyrics, Poetry, Cover Art, Visualisers, stems, and Royalty-Free or paid items.',
      '"Free Use" means limited streaming, preview, or promotional access granted at Fanqart\'s discretion.',
      '"Audio Uploads" means vocal recordings, stems, samples, project elements, and reference tracks uploaded alongside or separate from a primary Creation.',
      '"License" means the usage rights granted for a Creation under the listing terms or accompanying license agreement.',
      '"Payout Request" means a Creator\'s request to withdraw eligible earnings from the Platform.',
    ],
  },
  {
    title: "2. Service & Creator Models",
    body: [
      "Fanqart provides discovery, hosting, direct messaging, checkout, and delivery tools for multi-format creative works across audio, text, and visual mediums. Creators may list works under free/royalty-free tiers, paid/licensed listings, or optional subscription/membership packs if offered. Transactions and licenses sit primarily between Creators and Buyers, while Fanqart facilitates checkout, delivery, and platform operations.",
    ],
  },
  {
    title: "3. Eligibility, Accounts & Minors",
    body: [
      "3.1 General Eligibility: Creators must be of legal age to contract (or act through a registered guardian where permitted) and complete required identity/KYC verification before payouts or restricted features. Buyers may participate subject to applicable law, with guardian acceptance where required.",
      "Accounts must use accurate information; you are solely responsible for credential security and must report suspected unauthorized access immediately. We may hold balances during investigation of suspected violations, suspend or terminate accounts, and retain or forfeit disputed funds where permitted by law and policy.",
      "3.2 Users Under 18 (Guardians): Where permitted, a minor may use the Platform only through a registered parent or legal guardian who accepts these Terms and any additional terms. The guardian is the contracting party and remains financially, legally, and operationally liable for the minor's account, activity, fees, chargebacks, refunds, and payouts (settled to guardian-verified accounts). Guardians warrant originality and third-party rights clearance for any minor-uploaded Creation. Eligible accounts may transition upon reaching majority and completing verification.",
    ],
  },
  {
    title: "4. Subscriptions, Billing & Renewals",
    body: [
      "Paid plans, packs, or add-ons require valid payment details (card, UPI, net banking, or other supported methods) and authorization for recurring or one-time charges plus applicable taxes and fees.",
      "Pricing, tiers, or promotional trials may change with notice; trial terms convert or expire as stated, and temporary authorization holds may occur.",
      "Subscriptions run for their stated term unless cancelled before renewal. Mid-term cancellations generally do not refund unused portions unless required by law or policy.",
      "Auto-renewal may draw from eligible credits/balances if available; insufficient balance can lapse benefits. We may suspend or terminate access for non-payment or material breach, with refunds for verified billing errors limited to overcharged amounts.",
    ],
  },
  {
    title: "5. Creator Profiles & Catalog Control",
    body: [
      "Creators manage public profiles, links, and listings, and must not alter deliverables after sale where prohibited by the applicable License.",
      "Exclusive sales may require removal or restriction from general catalog sale; non-exclusive catalog items follow their stated terms.",
      "Fanqart may remove, disable, or suspend any listing or profile for infringement claims, legal/government orders, safety risks, or policy breaches.",
    ],
  },
  {
    title: "6. Purchases, Licensing, Fees & Refunds",
    body: [
      "6.1 Refunds: Platform/subscription fees and digital orders are handled at Fanqart's discretion and as required by applicable law; no fixed refund guarantee applies unless explicitly stated on a specific listing or required by law. For multi-format Creations, Fanqart facilitates delivery rather than acting as the underlying author; post-sale disputes over scope or quality rest primarily with the applicable License, though we may assist processors in cases of failed/duplicate charges, fraud, or verified infringement. Payment gateway fees are generally non-refundable; platform fees follow stated rules.",
      "6.2 Order Acceptance & Cancellation: Orders are offers accepted upon confirmation/delivery; access is provided in the account or download flow. We may cancel, reverse, or withhold access for failed/reversed payments, suspected fraud, incomplete verification, takedowns, or legal directives, refunding eligible amounts where applicable.",
      "6.3 Verification: Additional verification may be requested before or after order acceptance; if cancelled for failed verification, charges are refunded or not collected.",
    ],
  },
  {
    title: "7. Third-Party Processors & Technical Glitches",
    body: [
      "Transactions, settlements, and security/analytics may rely on third-party processors and sub-processors (such as Razorpay, banking rails, cloud storage, and security providers). You authorize instructions needed to process payments and accept sub-processor usage.",
      "Fanqart is not a bank or deposit institution; payout timing and holds depend on processors, compliance checks, and law.",
      "If a technical glitch allows download without completed payment or debits without settlement, Buyers remain obligated to settle validly owed amounts and parties must coordinate with the processor/platform. Gateway/technical failures are outside Fanqart's warranty to the extent permitted by law.",
    ],
  },
  {
    title: "8. Acquiring, Licensing, Fees, Reserves & Payouts",
    body: [
      "Creators warrant full rights, sample/stem/text/visual clearances, and non-infringement for every Creation; any claims arising from a sale/license are directed to the responsible party rather than Fanqart to the extent permitted by law.",
      "Licenses bind the parties according to the terms shown prior to checkout; unauthorized exploitation is a breach.",
      "Buyer platform fees and Creator gateway/service fees (net of applicable taxes) may apply; processors may hold funds for risk/chargeback windows (including extended holds where warranted).",
      "Fee schedules may be updated with notice; reserve accounts or payout holds may be applied to cover refunds, chargebacks, or IP disputes without interest, control, or assignment rights over reserve funds.",
      "During early operations, payouts may use manual/admin-verified Payout Requests with identity, tax/PAN, and bank/UPI checks, deducting refunds or reversals.",
    ],
  },
  {
    title: "9. Third-Party Apps & External Links",
    body: [
      "Integrations, devices, and external links are used at your own risk and are governed by their own terms and privacy policies.",
    ],
  },
  {
    title: "10. User-Generated Content (UGC) & AI/Derivative Disclosure",
    body: [
      "UGC includes cover art, visualisers, tags, descriptions, credits, previews, lyrics, poetry, comments, messages, and supporting audio/stems. You retain ownership subject to Licenses and warrant originality and third-party consents.",
      "By submitting UGC, you grant Fanqart a worldwide, royalty-free, non-exclusive license to host, store, reproduce, display, transcode, and distribute it to operate and promote the Platform (with removal/wind-down procedures for valid complaints). Submissions remain non-confidential unless covered by a separate written agreement.",
      "Prohibited UGC includes unlawful, defamatory, hateful, non-consensual, infringing, deceptive, or malware-laden material; impersonation; or unauthorized likeness/voice/AI imitation of real people. Moderation and automated checks are discretionary and do not create a duty to monitor all content; backups of your master files remain your responsibility.",
    ],
  },
  {
    title: "11. Platform Access & License to Use",
    body: [
      "We aim for reliable availability but cannot guarantee uninterrupted uptime, and maintenance or changes may occur without prior notice. Subject to compliance, you receive a limited, revocable, non-transferable license to access the Platform for personal/authorized use.",
    ],
  },
  {
    title: "12. Restrictions on Scraping & Extraction",
    body: [
      "You may not copy, resell, sublicense, mirror, scrape, data-mine, automate extraction, or build competing catalogs from Platform listings, audio, lyrics, poetry, artwork, or pricing without written permission.",
    ],
  },
  {
    title: "13. Prohibited Conduct & License Limits",
    body: [
      "Do not bypass security, rate limits, auth, or payment checks; interfere with infrastructure; harvest user data; commit fraud; or violate applicable law.",
      "Licensed Creations may not be resold, sublicensed, modified beyond license scope, or used in restricted media (such as broadcast/film/ads) without explicit rights.",
    ],
  },
  {
    title: "14. Objectionable Content, IP Complaints & Disputed Creations",
    body: [
      "Report unlawful or infringing content with work details, URLs, ownership/good-faith statements, and contact info to fanqartt@gmail.com. We may restrict access, review notices promptly, notify uploaders, process counter-notices, and comply with legal orders.",
      "If a Creation faces a valid claim, we may pause downloads, notify affected Buyers, and recover/offset refunds or reserves from the responsible Creator where permitted.",
    ],
  },
  {
    title: "15. Intellectual Property & Marks",
    body: [
      "Platform software, UI, branding, and logos belong to Fanqart or its licensors; Creators retain underlying rights in their original Creations. Unauthorized use of Fanqart marks is prohibited.",
    ],
  },
  {
    title: "16. Electronic Communications",
    body: [
      "You consent to electronic notices, receipts, and updates (email, in-app, SMS where applicable) in satisfaction of writing requirements under applicable law. Keep contact details current. Official email contact: fanqartt@gmail.com.",
    ],
  },
  {
    title: "17. Support, Complaints & Grievance Handling",
    body: [
      "Report issues, copyright notices, or grievances through our official email: fanqartt@gmail.com (Website: https://fanqart.com). We acknowledge and address genuine complaints and grievances within reasonable timelines required by applicable law.",
      "Grievance Officer: Krishna Kumar Prajapati",
      "Email: fanqartt@gmail.com",
      "Address: Mahoba, Uttar Pradesh, India",
    ],
  },
  {
    title: "18. Indemnity",
    body: [
      "You agree to indemnify and defend Fanqart and its Affiliates against claims, losses, damages, penalties, and reasonable legal fees arising from your Creations, license breaches, unauthorized leaks/misuse by your account, or violation of these Terms.",
    ],
  },
  {
    title: "19. Content Protection, No Leakage Guarantee, Disclaimers & Limitation of Liability",
    body: [
      "No Leakage Guarantee: While Fanqart applies reasonable technical and moderation safeguards, no online platform can guarantee complete prevention against screen recording, ripping, re-uploading, piracy, scraping, or third-party leaks. Creators must maintain offline master backups of all audio, stems, lyrics, poetry, visualisers, and artwork.",
      'Disclaimers: The Platform and Creations are provided "as is" and "as available" without warranties of accuracy, completeness, uninterrupted availability, merchantability, or fitness for a particular purpose. Fanqart is not a party to private License agreements between Users.',
      "Limitation of Liability: To the maximum extent permitted by applicable law, Fanqart and its Affiliates are not liable for indirect, incidental, consequential, special, or punitive damages, lost profits, data loss, unauthorized leaks, or user-to-user disputes.",
    ],
  },
  {
    title: "20. Amendments",
    body: [
      "We may update these Terms at any time; continued use after posting constitutes acceptance, except where prior orders or mandatory law require otherwise.",
    ],
  },
  {
    title: "21. Force Majeure, Headings & No Agency",
    body: [
      "Events beyond reasonable control do not create default; headings are for convenience only; nothing creates a partnership, joint venture, or agency relationship.",
    ],
  },
  {
    title: "22. Waiver & Information-Centric Scope",
    body: [
      "Failure to enforce a right is not a waiver. Listings reflect information supplied by Users, and accuracy/currency is not guaranteed.",
    ],
  },
  {
    title: "23. Feedback & Help Tickets",
    body: [
      "Feedback helps improve checkout, playback, downloads, and moderation without creating compensation obligations; submit genuine issues to fanqartt@gmail.com.",
    ],
  },
  {
    title: "24. Privacy",
    body: [
      "Personal data is handled under Fanqart's Privacy Policy and applicable law; discontinue use if you object to those practices.",
    ],
  },
  {
    title: "25. Governing Law, Disputes & Language",
    body: [
      "These Terms are governed by the laws of India, subject to the exclusive jurisdiction of the competent courts in Mahoba, Uttar Pradesh, India. Parties agree to attempt good-faith resolution within 30 days of written notice before arbitration or court proceedings under applicable Indian law, subject to statutory claim windows and IP/injunctive exceptions. Official notices are in English.",
    ],
  },
];

export default function TermsPage() {
  const [t, setT] = useState("pink");

  useEffect(() => {
    const saved =
      localStorage.getItem("fanqart_theme") ||
      localStorage.getItem("kstudio_theme") ||
      "pink";
    const key = saved in BG ? saved : "pink";
    setT(key);
    document.documentElement.dataset.theme = key;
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
          <Link
            href="/privacy"
            className="text-xs font-semibold underline opacity-80 hover:opacity-100"
          >
            Privacy Policy
          </Link>
        </div>

        <header className="mb-8 rounded-2xl border border-current/15 bg-black/15 p-6">
          <div className="flex items-center gap-2 opacity-80">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Legal
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Terms &amp; Conditions — Fanqart
          </h1>
          <p className="mt-2 text-xs opacity-70">
            Effective Date: 30 December 2026 • Website: https://fanqart.com •
            Operated by Krishna Kumar Prajapati
          </p>
          <p className="mt-4 text-xs leading-relaxed opacity-85 sm:text-sm">
            Welcome to the Terms and Conditions (&quot;Terms&quot;) of Fanqart
            (&quot;Platform,&quot; &quot;we,&quot; &quot;our,&quot; or
            &quot;us&quot;), operated by Krishna Kumar Prajapati. These Terms
            govern your access to and use of our website (fanqart.com), web
            applications, mobile interfaces, social channels, and related
            creative services for music producers, lyricists, poets, composers,
            visual artists, and buyers (&quot;Users,&quot; &quot;Creators,&quot;
            &quot;Sellers,&quot; or &quot;Buyers&quot;). Additional licensing
            terms, subscription terms, or policies may apply alongside these
            Terms; if a conflict arises, the specific additional terms govern
            the relevant feature.
          </p>
          <p className="mt-3 text-xs font-semibold leading-relaxed opacity-95 sm:text-sm">
            BY USING FANQART, YOU ACCEPT THESE LEGALLY BINDING TERMS, INCLUDING
            DISPUTE RESOLUTION AND LIABILITY LIMITATIONS. Electronic records
            under applicable law apply without requiring physical or digital
            signatures. If you do not agree, do not use the Platform.
          </p>
        </header>

        <div className="space-y-4">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-current/15 bg-black/15 p-5"
            >
              <h2 className="text-sm font-extrabold sm:text-base">
                {sec.title}
              </h2>
              <div className="mt-2 space-y-2 text-xs leading-relaxed opacity-85 sm:text-sm">
                {sec.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-8 rounded-2xl border border-current/15 bg-black/15 p-5 text-xs opacity-75">
          Grievance Officer: Krishna Kumar Prajapati • Email:{" "}
          <a href="mailto:fanqartt@gmail.com" className="underline">
            fanqartt@gmail.com
          </a>{" "}
          • Address: Mahoba, Uttar Pradesh, India
        </footer>
      </div>
    </main>
  );
}