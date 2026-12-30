"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Heart,
  Music,
  Feather,
  Image as ImageIcon,
  Layers,
  Video,
  Share2,
  Check,
  ShoppingCart,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Creation = {
  id: number;
  title: string;
  category: string;
  price: number;
  bpm: number | null;
  key_scale: string | null;
  mood: string | null;
  lyrics_text: string | null;
  rights: string;
  file_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
  user_id?: string | null;
  user_email?: string | null;
  artist_name?: string | null;
  is_royalty_free?: boolean | null;
};

type ThemeKey = "midnight" | "gold" | "purple" | "pink" | "emerald" | "white";

const THEME_STYLES: Record<
  ThemeKey,
  { bg: string; card: string; accent: string; btn: string; muted: string }
> = {
  midnight: {
    bg: "bg-[#050b1f] text-slate-100",
    card: "bg-[#0b1636] border-blue-900/50",
    accent: "text-sky-400",
    btn: "bg-blue-500 text-white hover:bg-blue-400",
    muted: "text-slate-400",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    card: "bg-zinc-900 border-zinc-800",
    accent: "text-amber-400",
    btn: "bg-amber-400 text-zinc-950 hover:bg-amber-300",
    muted: "text-zinc-400",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    card: "bg-[#1a0e30] border-purple-900/50",
    accent: "text-purple-400",
    btn: "bg-purple-500 text-white hover:bg-purple-400",
    muted: "text-purple-200/75",
  },
  pink: {
    bg: "bg-[#170713] text-pink-50",
    card: "bg-[#2b0e24] border-pink-900/60",
    accent: "text-pink-400",
    btn: "bg-pink-500 text-white hover:bg-pink-400",
    muted: "text-pink-200/75",
  },
  emerald: {
    bg: "bg-[#051612] text-emerald-50",
    card: "bg-[#0d2d25] border-emerald-900/60",
    accent: "text-emerald-400",
    btn: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
    muted: "text-emerald-200/75",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    card: "bg-white border-slate-200",
    accent: "text-blue-600",
    btn: "bg-blue-600 text-white hover:bg-blue-500",
    muted: "text-slate-500",
  },
};

function readTheme(): ThemeKey {
  if (typeof window === "undefined") return "midnight";
  try {
    const raw =
      localStorage.getItem("fanqart_theme") ||
      localStorage.getItem("kstudio_theme") ||
      document.documentElement.dataset.theme ||
      "midnight";
    if (raw === "beat22") return "midnight";
    if (raw in THEME_STYLES) return raw as ThemeKey;
  } catch {
    // ignore
  }
  return "midnight";
}

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const itemId = Number(params?.id);

  const [themeKey, setThemeKey] = useState<ThemeKey>("midnight");
  const [item, setItem] = useState<Creation | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [canDownload, setCanDownload] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const t = THEME_STYLES[themeKey];

  useEffect(() => {
    setThemeKey(readTheme());
  }, []);

  useEffect(() => {
    if (!itemId || Number.isNaN(itemId)) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("creations")
        .select("*")
        .eq("id", itemId)
        .maybeSingle();

      if (data) {
        const creation = data as Creation;
        setItem(creation);

        try {
          const likes = JSON.parse(localStorage.getItem("kstudio_likes") || "[]");
          if (Array.isArray(likes)) setLiked(likes.includes(creation.id));
        } catch {
          // ignore
        }

        const isFree = Boolean(
          creation.is_royalty_free ||
            Number(creation.price) === 0 ||
            creation.rights === "Royalty-Free"
        );

        const { data: userRes } = await supabase.auth.getUser();
        const user = userRes.user;
        const isOwner = Boolean(
          (user?.id && creation.user_id === user.id) ||
            (user?.email && creation.user_email === user.email)
        );

        let hasPaidOrder = false;
        if (user?.id || user?.email) {
          let q = supabase
            .from("orders")
            .select("status")
            .eq("creation_id", creation.id)
            .in("status", ["paid", "completed", "fulfilled"])
            .limit(1);
          q = user.id ? q.eq("user_id", user.id) : q.eq("buyer_email", user.email!);
          const { data: orders } = await q;
          hasPaidOrder = Boolean(orders && orders.length > 0);
        }

        setCanDownload(isFree || isOwner || hasPaidOrder);
      }
      setLoading(false);
    };

    load();
  }, [itemId]);

  const artistName = useMemo(() => {
    if (!item) return "Fanqart Artist";
    if (item.artist_name?.trim()) return item.artist_name.trim();
    if (item.user_email?.includes("@")) return item.user_email.split("@")[0];
    return "Fanqart Artist";
  }, [item]);

  const toggleLike = () => {
    if (!item) return;
    try {
      const likes: number[] = JSON.parse(localStorage.getItem("kstudio_likes") || "[]");
      const next = likes.includes(item.id)
        ? likes.filter((id) => id !== item.id)
        : [...likes, item.id];
      localStorage.setItem("kstudio_likes", JSON.stringify(next));
      setLiked(!liked);
    } catch {
      // ignore
    }
  };

  const addToCart = () => {
    if (!item) return;
    try {
      const cart: Creation[] = JSON.parse(localStorage.getItem("kstudio_cart") || "[]");
      if (!cart.some((c) => c.id === item.id)) {
        cart.push(item);
        localStorage.setItem("kstudio_cart", JSON.stringify(cart));
      }
      setNotice("Added to cart.");
      setTimeout(() => setNotice(null), 2500);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!item || !canDownload) return;
    if ((item.category === "Lyrics" || item.category === "Poetry") && item.lyrics_text) {
      const blob = new Blob([`${item.title}\n\n${item.lyrics_text}`], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${item.title}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    if (item.file_url) {
      const a = document.createElement("a");
      a.href = item.file_url;
      a.download = item.title;
      a.target = "_blank";
      a.click();
    }
  };

  const renderIcon = (category: string) => {
    if (category === "Beat" || category === "Composition") return <Music className={`h-14 w-14 ${t.accent}`} />;
    if (category === "Sample Pack") return <Layers className={`h-14 w-14 ${t.accent}`} />;
    if (category === "Lyrics" || category === "Poetry") return <Feather className={`h-14 w-14 ${t.accent}`} />;
    if (category === "Visualiser") return <Video className={`h-14 w-14 ${t.accent}`} />;
    return <ImageIcon className={`h-14 w-14 ${t.accent}`} />;
  };

  return (
    <main className={`min-h-screen px-4 py-8 ${t.bg}`}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold hover:underline">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Fanqart</span>
          </Link>
          {notice && <span className="text-xs font-semibold text-emerald-400">{notice}</span>}
        </div>

        {loading ? (
          <div className={`rounded-2xl border p-8 text-center text-sm ${t.card}`}>Loading details...</div>
        ) : !item ? (
          <div className={`rounded-2xl border p-8 text-center text-sm ${t.card}`}>Item not found.</div>
        ) : (
          <div className={`grid gap-6 rounded-2xl border p-6 md:grid-cols-2 ${t.card}`}>
            <div className="overflow-hidden rounded-xl bg-black/30">
              {item.file_url && item.category === "Visualiser" ? (
                <video src={item.file_url} controls className="aspect-square w-full object-cover" />
              ) : item.thumbnail_url || item.file_url ? (
                <img
                  src={item.thumbnail_url || item.file_url || ""}
                  alt={item.title}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center">{renderIcon(item.category)}</div>
              )}
            </div>

            <div className="flex flex-col justify-between space-y-5">
              <div>
                <span className={`text-xs font-bold uppercase tracking-wider ${t.accent}`}>
                  {item.category} • {item.rights}
                </span>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{item.title}</h1>
                <p className={`mt-1 text-xs ${t.muted}`}>By {artistName}</p>
                <p className={`mt-4 text-2xl font-extrabold ${t.accent}`}>
                  {item.is_royalty_free || Number(item.price) === 0 ? "Free" : `₹${Number(item.price).toLocaleString("en-IN")}`}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  {item.bpm && <span className="rounded-full border border-current/15 px-3 py-1">{item.bpm} BPM</span>}
                  {item.key_scale && <span className="rounded-full border border-current/15 px-3 py-1">{item.key_scale}</span>}
                  {item.mood && <span className="rounded-full border border-current/15 px-3 py-1">{item.mood}</span>}
                </div>

                {item.file_url && item.category !== "Visualiser" && item.category !== "Cover Art" && (
                  <audio src={item.file_url} controls className="mt-5 w-full" />
                )}

                {item.lyrics_text && (
                  <div className="mt-5 max-h-56 overflow-y-auto rounded-xl border border-current/10 bg-black/25 p-4 text-xs leading-relaxed whitespace-pre-wrap">
                    {item.lyrics_text}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-current/10">
                <button
                  type="button"
                  onClick={addToCart}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${t.btn}`}
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={toggleLike}
                  className="inline-flex items-center gap-1.5 rounded-full border border-current/20 px-4 py-2 text-xs font-bold"
                >
                  <Heart className={`h-4 w-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`} />
                  {liked ? "Saved" : "Favorite"}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-current/20 px-4 py-2 text-xs font-bold"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                  {copied ? "Copied" : "Share"}
                </button>
                {canDownload && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}