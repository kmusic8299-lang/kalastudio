"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, LoaderCircle, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Order = {
  id: number | string;
  creation_id: number | string | null;
  amount: number | null;
  status: string | null;
  paid_at: string | null;
  created_at?: string | null;
};

type Creation = {
  id: number;
  title: string;
  category: string;
  thumbnail_url: string | null;
  price: number | null;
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

export default function PurchasesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [creations, setCreations] = useState<Record<string, Creation>>({});
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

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
        .select("id,creation_id,amount,status,paid_at,created_at")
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
          .select("id,title,category,thumbnail_url,price")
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
        const payload = (await response.json()) as { url?: string; error?: string };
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
    <main className="min-h-screen bg-[#080f24] px-4 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              K Studio
            </p>
            <h1 className="mt-1 text-2xl font-bold">Purchases</h1>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Back to store
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-white/10 py-16 text-sm text-slate-400">
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            Loading purchases...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-white/10 py-16 text-slate-400">
            <ShoppingBag className="mb-3 h-8 w-8" />
            <p className="text-sm">You do not have any purchases yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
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
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  {creation?.thumbnail_url ? (
                    <img
                      src={creation.thumbnail_url}
                      alt=""
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-blue-500/10">
                      <ShoppingBag className="h-5 w-5 text-blue-400" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-sm font-bold">
                        {creation?.title || `Purchase #${String(order.id)}`}
                      </h2>
                      {isRefunded && (
                        <span className="rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                          Refunded
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {creation?.category || "Digital item"} ·{" "}
                      {order.paid_at
                        ? new Date(order.paid_at).toLocaleDateString()
                        : isRefunded
                          ? "Refunded"
                          : "Paid"}
                    </p>
                  </div>

                  {isPaid ? (
                    <button
                      type="button"
                      onClick={() => downloadOrder(order, creation?.title)}
                      disabled={isDownloading}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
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
                      className="cursor-not-allowed rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-400"
                    >
                      {isRefunded ? "Refunded" : "Unavailable"}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}