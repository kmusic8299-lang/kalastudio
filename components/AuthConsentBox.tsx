"use client";

import Link from "next/link";

type AuthConsentBoxProps = {
  accepted: boolean;
  onChange: (checked: boolean) => void;
  onOpenCookies?: () => void;
};

export default function AuthConsentBox({
  accepted,
  onChange,
  onOpenCookies,
}: AuthConsentBoxProps) {
  return (
    <div className="space-y-2 rounded-xl border border-white/15 bg-black/25 p-3 text-xs text-slate-200">
      <label className="flex cursor-pointer items-start gap-2.5 leading-relaxed">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => onChange(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-sky-500"
        />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="font-semibold underline hover:opacity-80">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold underline hover:opacity-80">
            Privacy &amp; Cookies Policy
          </Link>
          , and acknowledge the use of essential cookies for sign-in and
          security.
        </span>
      </label>

      {onOpenCookies && (
        <div className="pl-6">
          <button
            type="button"
            onClick={onOpenCookies}
            className="text-[11px] underline opacity-80 hover:opacity-100"
          >
            Manage Cookie Preferences
          </button>
        </div>
      )}
    </div>
  );
}