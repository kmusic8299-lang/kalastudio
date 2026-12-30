"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, LoaderCircle, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ThemeKey = "pink" | "emerald" | "gold" | "purple" | "white";

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    cardBg: string;
    border: string;
    accentBg: string;
    accentText: string;
    subtleText: string;
    buttonOutline: string;
  }
> = {
  pink: {
    bg: "bg-[#170713] text-pink-50",
    cardBg: "bg-[#2b0e24]",
    border: "border-pink-900/50",
    accentBg: "bg-pink-500 text-white hover:bg-pink-400",
    accentText: "text-pink-400",
    subtleText: "text-pink-200/75",
    buttonOutline: "border-pink-800/70 bg-black/25 text-pink-100 hover:border-pink-400",
  },
  emerald: {
    bg: "bg-[#051612] text-emerald-50",
    cardBg: "bg-[#0d2d25]",
    border: "border-emerald-900/50",
    accentBg: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
    accentText: "text-emerald-400",
    subtleText: "text-emerald-200/75",
    buttonOutline: "border-emerald-800/70 bg-black/25 text-emerald-100 hover:border-emerald-400",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    cardBg: "bg-zinc-900",
    border: "border-zinc-800",
    accentBg: "bg-amber-400 text-zinc-950 hover:bg-amber-300",
    accentText: "text-amber-400",
    subtleText: "text-zinc-400",
    buttonOutline: "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    cardBg: "bg-[#1a0e30]",
    border: "border-purple-900/50",
    accentBg: "bg-purple-500 text-white hover:bg-purple-400",
    accentText: "text-purple-400",
    subtleText: "text-purple-200/70",
    buttonOutline: "border-purple-800/70 bg-black/25 text-purple-100 hover:border-purple-400",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    cardBg: "bg-white",
    border: "border-slate-200 shadow-sm",
    accentBg: "bg-emerald-600 text-white hover:bg-emerald-500",
    accentText: "text-emerald-600",
    subtleText: "text-slate-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500",
  },
};

function normalizeThemeKey(raw: string | null | undefined): ThemeKey {
  if (!raw) return "pink";
  if (raw === "beat22" || raw === "midnight") return "pink";
  if (raw in THEMES) return raw as ThemeKey;
  return "pink";
}

type Order = {
  id: number | string;
  creation_id: number | string | null;
  amount: number | null;
  status: string | null;
  paid_at: string | null;
  created_at?: string | null;
  license_tier?: string | null;
  payment_ref?: string | null;
};

type Creation = {
  id: number;
  title: string;
  category: string;
  thumbnail_url: string | null;
  price: number | null;
  rights?: string | null;
  bpm?: number | null;
  key_scale?: string | null;
  mood?: string | null;
  genre?: string | null;
  publishing_rights?: string | null;
  license_period?: string | null;
  is_royalty_free?: boolean | null;
  tags?: string | null;
};

function makeSafeFilename(title: string, fallbackExt = "") {
  const cleaned = title
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const base = cleaned || "download";
  if (!fallbackExt || base.toLowerCase().endsWith(fallbackExt.toLowerCase())) {
    return base;
  }
  return `${base}${fallbackExt}`;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

function formatINR(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PurchasesPage() {
  const router = useRouter();
  const [themeKey, setThemeKey] = useState<ThemeKey>("pink");
  const theme = THEMES[themeKey];

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [creations, setCreations] = useState<Record<string, Creation>>({});
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const syncTheme = () => {
      try {
        const saved =
          localStorage.getItem("fanqart_theme") ||
          localStorage.getItem("kstudio_theme") ||
          document.documentElement.dataset.theme;
        const normalized = normalizeThemeKey(saved);
        setThemeKey(normalized);
        document.documentElement.dataset.theme = normalized;
      } catch {
        // ignore storage errors
      }
    };
    syncTheme();
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  useEffect(() => {
    let active = true;

    const loadPurchases = async () => {
      setLoading(true);
      setError(null);

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      const session = sessionData.session;

      if (sessionError || !session) {
        router.replace("/login?mode=login");
        return;
      }

      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", session.user.id)
        .in("status", ["paid", "refunded"])
        .order("paid_at", { ascending: false });

      if (!active) return;

      if (orderError) {
        setError(orderError.message);
        setLoading(false);
        return;
      }

      const visibleOrders = (orderData || []) as Order[];
      setOrders(visibleOrders);

      const creationIds = Array.from(
        new Set(
          visibleOrders
            .map((order) => order.creation_id)
            .filter((id): id is number | string => id !== null)
        )
      );

      if (creationIds.length > 0) {
        const { data: creationData, error: creationError } = await supabase
          .from("creations")
          .select("*")
          .in("id", creationIds);

        if (!active) return;

        if (creationError) {
          setError(creationError.message);
        } else {
          const byId: Record<string, Creation> = {};
          for (const creation of (creationData || []) as Creation[]) {
            byId[String(creation.id)] = creation;
          }
          setCreations(byId);
        }
      }

      setLoading(false);
    };

    void loadPurchases();
    return () => {
      active = false;
    };
  }, [router]);

  const visibleOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.status === "paid" || order.status === "refunded"
      ),
    [orders]
  );

  const downloadOrder = async (order: Order, title?: string) => {
    if (order.status === "refunded") {
      setError("This order has been refunded and cannot be downloaded.");
      return;
    }

    if (order.status !== "paid") {
      setError("This order is not eligible for download.");
      return;
    }

    const orderId = order.id;
    setDownloadingId(String(orderId));
    setError(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        router.replace("/login?mode=login");
        return;
      }

      const response = await fetch(
        `/api/downloads/${encodeURIComponent(String(orderId))}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        const errPayload = contentType.includes("application/json")
          ? ((await response.json()) as { error?: string })
          : null;
        throw new Error(errPayload?.error || "Unable to download this purchase.");
      }

      if (contentType.includes("application/json")) {
        const payload = (await response.json()) as {
          url?: string;
          error?: string;
        };
        if (!payload.url) {
          throw new Error(payload.error || "Unable to download this purchase.");
        }

        const extMatch = payload.url.split("?")[0].match(/\.[a-zA-Z0-9]{2,5}$/);
        const filename = makeSafeFilename(
          title || `purchase-${String(orderId)}`,
          extMatch ? extMatch[0] : ""
        );

        try {
          const fileRes = await fetch(payload.url);
          if (!fileRes.ok) throw new Error("Fetch failed");
          const blob = await fileRes.blob();
          triggerBlobDownload(blob, filename);
        } catch {
          window.location.assign(payload.url);
        }
        return;
      }

      const disposition = response.headers.get("content-disposition") || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const filename =
        match?.[1] ||
        makeSafeFilename(title || `purchase-${String(orderId)}`, ".txt");
      const blob = await response.blob();
      triggerBlobDownload(blob, filename);
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Unable to download this purchase."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <main
      className={`min-h-screen px-4 py-10 transition-colors duration-300 ${theme.bg}`}
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p
              className={`text-xs font-bold uppercase tracking-[0.2em] ${theme.accentText}`}
            >
              Fanqart
            </p>
            <h1 className="mt-1 text-2xl font-bold">Purchases</h1>
          </div>
          <Link
            href="/"
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${theme.buttonOutline}`}
          >
            Back to store
          </Link>
        </div>

        {loading ? (
          <div
            className={`flex items-center justify-center rounded-2xl border py-16 text-sm ${theme.cardBg} ${theme.border} ${theme.subtleText}`}
          >
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            Loading purchases...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        ) : visibleOrders.length === 0 ? (
          <div
            className={`flex flex-col items-center rounded-2xl border py-16 ${theme.cardBg} ${theme.border} ${theme.subtleText}`}
          >
            <ShoppingBag className="mb-3 h-8 w-8" />
            <p className="text-sm">You do not have any purchases yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order) => {
              const creation = order.creation_id
                ? creations[String(order.creation_id)]
                : undefined;
              const isRefunded = order.status === "refunded";
              const isPaid = order.status === "paid";
              const isDownloading = downloadingId === String(order.id);

              return (
                <article
                  key={String(order.id)}
                  className={`rounded-2xl border p-4 sm:p-5 ${theme.cardBg} ${theme.border}`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {creation?.thumbnail_url ? (
                      <img
                        src={creation.thumbnail_url}
                        alt={creation.title || "Creation"}
                        className="h-20 w-20 shrink-0 rounded-xl border border-current/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-current/15 bg-black/15">
                        <ShoppingBag className={`h-6 w-6 ${theme.accentText}`} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-extrabold">
                          {creation?.title || `Purchase #${String(order.id)}`}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isRefunded
                              ? "border border-rose-400/30 bg-rose-500/15 text-rose-300"
                              : "border border-emerald-400/30 bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {isRefunded ? "Refunded" : "Paid"}
                        </span>
                        {creation?.is_royalty_free && (
                          <span className="rounded-full border border-current/20 bg-current/10 px-2.5 py-0.5 text-[11px] font-semibold">
                            Royalty-Free
                          </span>
                        )}
                      </div>

                      <p className={`mt-1 text-xs ${theme.subtleText}`}>
                        {creation?.category || "Digital item"}
                        {creation?.genre ? ` · ${creation.genre}` : ""}
                        {order.paid_at
                          ? ` · Paid on ${formatDate(order.paid_at)}`
                          : order.created_at
                          ? ` · Ordered on ${formatDate(order.created_at)}`
                          : ""}
                      </p>

                      <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-current/15 bg-black/15 p-3 text-xs sm:grid-cols-4">
                        <div>
                          <dt className={theme.subtleText}>Order ID</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            #{String(order.id)}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>Amount Paid</dt>
                          <dd className="mt-0.5 font-semibold">
                            {formatINR(order.amount ?? creation?.price)}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>License / Rights</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            {order.license_tier || creation?.rights || "Standard"}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>License Period</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            {creation?.license_period || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>Publishing</dt>
                          <dd className="mt-0.5 font-semibold">
                            {creation?.publishing_rights || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>BPM / Key</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            {[
                              creation?.bpm ? `${creation.bpm} BPM` : null,
                              creation?.key_scale || null,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>Mood</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            {creation?.mood || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className={theme.subtleText}>Reference</dt>
                          <dd className="mt-0.5 truncate font-semibold">
                            {order.payment_ref || "—"}
                          </dd>
                        </div>
                      </dl>

                      {creation?.tags && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {creation.tags
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean)
                            .map((tag) => (
                              <span
                                key={tag}
                                className={`rounded-full border border-current/15 bg-current/5 px-2.5 py-0.5 text-[11px] font-medium ${theme.accentText}`}
                              >
                                #{tag}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      {isPaid ? (
                        <button
                          type="button"
                          onClick={() => downloadOrder(order, creation?.title)}
                          disabled={isDownloading}
                          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${theme.accentBg}`}
                        >
                          {isDownloading ? (
                            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                          Download
                        </button>
                      ) : (
                        <span
                          aria-disabled="true"
                          className="cursor-not-allowed rounded-lg border border-current/15 bg-black/15 px-3.5 py-2 text-xs font-semibold opacity-60"
                        >
                          {isRefunded ? "Refunded" : "Unavailable"}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}