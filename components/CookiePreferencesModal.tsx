"use client";

import { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";

export type CookiePrefs = {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
};

const STORAGE_KEY = "fanqart_cookie_prefs";

export function readCookiePrefs(): CookiePrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CookiePrefs;
  } catch {
    return null;
  }
}

export function saveCookiePrefs(
  prefs: Omit<CookiePrefs, "essential" | "updatedAt">
) {
  const payload: CookiePrefs = {
    essential: true,
    preferences: prefs.preferences,
    analytics: prefs.analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  return payload;
}

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function CookiePreferencesModal({ open, onClose }: Props) {
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    if (!open) return;
    const existing = readCookiePrefs();
    if (existing) {
      setPreferences(Boolean(existing.preferences));
      setAnalytics(Boolean(existing.analytics));
    }
  }, [open]);

  if (!open) return null;

  const handleAcceptAll = () => {
    saveCookiePrefs({ preferences: true, analytics: true });
    onClose();
  };

  const handleRejectOptional = () => {
    saveCookiePrefs({ preferences: false, analytics: false });
    onClose();
  };

  const handleSave = () => {
    saveCookiePrefs({ preferences, analytics });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b1636] p-5 text-slate-100 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Cookie className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-extrabold">Cookie Preferences</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 p-1.5 hover:bg-white/10"
            aria-label="Close cookie preferences"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-300">
          Fanqart uses essential cookies to keep you signed in and protect
          checkout and sessions. Optional categories help remember UI settings
          and understand general usage.
        </p>

        <div className="space-y-3 text-xs">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3">
            <div>
              <p className="font-bold text-white">Essential Cookies</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Required for authentication, security, and core marketplace
                features. Always active.
              </p>
            </div>
            <input
              type="checkbox"
              checked
              disabled
              className="mt-1 h-4 w-4 accent-sky-500"
            />
          </div>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3">
            <div>
              <p className="font-bold text-white">Preference Storage</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Remembers theme selection, follow states, and playback settings.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              className="mt-1 h-4 w-4 accent-sky-500"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-3">
            <div>
              <p className="font-bold text-white">Analytics</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Helps improve site reliability and creator discovery features.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="mt-1 h-4 w-4 accent-sky-500"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleRejectOptional}
            className="rounded-full border border-white/20 px-3.5 py-2 text-xs font-bold hover:bg-white/10"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/25"
          >
            Save Choices
          </button>
          <button
            type="button"
            onClick={handleAcceptAll}
            className="rounded-full bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}