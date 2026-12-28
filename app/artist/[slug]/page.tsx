"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  Feather,
  Handshake,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Music,
  Pause,
  Play,
  Share2,
  Sparkles,
  User,
  Video,
  X,
} from "lucide-react";
import BuyButton from "@/components/BuyButton";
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

type ProfileRow = {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
};

type ThemeKey = "beat22" | "gold" | "purple" | "white";

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    navBg: string;
    cardBg: string;
    cardBorder: string;
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    buttonOutline: string;
  }
> = {
  beat22: {
    bg: "bg-[#050b1f] text-slate-100",
    navBg: "bg-[#07112e]/95 border-blue-900/50",
    cardBg: "bg-[#0b1636]",
    cardBorder: "border-blue-900/40",
    subtleText: "text-slate-400",
    accentText: "text-sky-400",
    accentBg: "bg-blue-500 text-white",
    accentHover: "hover:bg-blue-400",
    buttonOutline: "border-white/15 bg-black/25 text-slate-100 hover:border-white/40",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    navBg: "bg-zinc-950/95 border-zinc-800",
    cardBg: "bg-zinc-900",
    cardBorder: "border-zinc-800",
    subtleText: "text-zinc-400",
    accentText: "text-amber-400",
    accentBg: "bg-amber-400 text-zinc-950",
    accentHover: "hover:bg-amber-300",
    buttonOutline: "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    navBg: "bg-[#140a24]/95 border-purple-900/50",
    cardBg: "bg-[#1a0e30]",
    cardBorder: "border-purple-900/50",
    subtleText: "text-purple-200/70",
    accentText: "text-purple-400",
    accentBg: "bg-purple-500 text-white",
    accentHover: "hover:bg-purple-400",
    buttonOutline: "border-purple-800/70 bg-black/25 text-purple-100 hover:border-purple-400",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    navBg: "bg-white/95 border-slate-200",
    cardBg: "bg-white",
    cardBorder: "border-slate-200 shadow-sm",
    subtleText: "text-slate-500",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600 text-white",
    accentHover: "hover:bg-blue-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500",
  },
};

function getArtistDisplayName(item: Creation): string {
  if (item.artist_name && item.artist_name.trim()) return item.artist_name.trim();
  if (item.user_email && item.user_email.includes("@")) return item.user_email.split("@")[0];
  return "K Studio Artist";
}

function getArtistSlug(item: Creation): string {
  const base = getArtistDisplayName(item)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return item.user_id || base || "artist";
}

export default function ArtistProfilePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = decodeURIComponent(params?.slug || "");

  const [themeKey, setThemeKey] = useState<ThemeKey>("beat22");
  const theme = THEMES[themeKey];

  const [items, setItems] = useState<Creation[]>([]);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copied, setCopied] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [readItem, setReadItem] = useState<Creation | null>(null);
  const [viewImageItem, setViewImageItem] = useState<Creation | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("kstudio_theme") as ThemeKey | null;
      if (savedTheme && THEMES[savedTheme]) setThemeKey(savedTheme);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      setUserId(userData.user?.id || null);
      setUserEmail(userData.user?.email || null);

      const { data: creationsData } = await supabase
        .from("creations")
        .select("*")
        .order("created_at", { ascending: false });

      const matched = (creationsData || []).filter((c: Creation) => {
        const byId = c.user_id && c.user_id === slug;
        const bySlug = getArtistSlug(c) === slug.toLowerCase();
        const byEmailHandle =
          c.user_email && c.user_email.split("@")[0].toLowerCase() === slug.toLowerCase();
        return Boolean(byId || bySlug || byEmailHandle);
      });

      setItems(matched);

      const targetUserId = matched[0]?.user_id || (slug.length > 20 ? slug : null);
      if (targetUserId) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("id, email, display_name, avatar_url, bio")
          .eq("id", targetUserId)
          .maybeSingle();
        if (profileData) setProfile(profileData);
      }

      setLoading(false);
    };

    loadData();
  }, [slug]);

  const artistName =
    profile?.display_name || (items[0] ? getArtistDisplayName(items[0]) : slug || "Artist");
  const artistEmail = profile?.email || items[0]?.user_email || null;

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const it of items) set.add(it.category);
    return Array.from(set);
  }, [items]);

  const visibleItems = useMemo(
    () => (selectedCategory === "All" ? items : items.filter((i) => i.category === selectedCategory)),
    [items, selectedCategory]
  );

  const togglePlay = (item: Creation) => {
    if (!item.file_url) return;
    if (playingId === item.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    setPlayingId(item.id);
    if (audioRef.current) {
      audioRef.current.src = item.file_url;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${artistName} • K Studio`, url });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQuickDm = () => {
    if (!userEmail && !userId) {
      router.push("/login?mode=login");
      return;
    }
    const target = artistEmail || artistName;
    try {
      const existing = JSON.parse(localStorage.getItem("kstudio_dms") || "[]");
      existing.push({
        id: `${Date.now()}`,
        sender: userEmail || "me",
        recipient: target.toLowerCase(),
        body: `Hey ${artistName}, came from your K Studio profile!`,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("kstudio_dms", JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }
    router.push(`/?search=${encodeURIComponent(artistName)}`);
  };

  const renderIcon = (cat: string) => {
    if (cat === "Beat" || cat === "Composition") return <Music className={`h-7 w-7 ${theme.accentText}`} />;
    if (cat === "Sample Pack") return <Layers className={`h-7 w-7 ${theme.accentText}`} />;
    if (cat === "Lyrics" || cat === "Poetry") return <Feather className={`h-7 w-7 ${theme.accentText}`} />;
    if (cat === "Visualiser") return <Video className={`h-7 w-7 ${theme.accentText}`} />;
    return <ImageIcon className={`h-7 w-7 ${theme.accentText}`} />;
  };

  return (
    <main className={`min-h-screen pb-16 ${theme.bg}`}>
      <audio ref={audioRef} onEnded={() => setPlayingId(null)} />

      <nav className={`sticky top-0 z-30 border-b backdrop-blur ${theme.navBg}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className={`inline-flex items-center gap-2 text-xs font-bold sm:text-sm ${theme.subtleText}`}>
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Marketplace</span>
          </Link>
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
            <span>K Studio</span>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-4 pt-8">
        <div className={`rounded-2xl border p-6 ${theme.cardBg} ${theme.cardBorder}`}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-current/20 bg-black/30 sm:h-20 sm:w-20">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={artistName} className="h-full w-full object-cover" />
                ) : (
                  <User className={`h-8 w-8 ${theme.accentText}`} />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold sm:text-3xl">{artistName}</h1>
                <p className={`mt-1 text-xs sm:text-sm ${theme.subtleText}`}>
                  {profile?.bio || "Independent creator on K Studio."}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
                  <span className={theme.accentText}>{items.length} Uploads</span>
                  <span className={theme.subtleText}>
                    {items.filter((i) => i.is_royalty_free || Number(i.price) === 0).length} Royalty-Free
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleQuickDm}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${theme.accentBg} ${theme.accentHover}`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>DM Artist</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                <span>{copied ? "Copied" : "Share Profile"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                selectedCategory === cat ? theme.accentBg : `border ${theme.buttonOutline}`
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <p className={`text-sm ${theme.subtleText}`}>Loading artist catalog...</p>
          ) : visibleItems.length === 0 ? (
            <div className={`rounded-2xl border p-8 text-center text-sm ${theme.cardBg} ${theme.cardBorder}`}>
              No uploads found for this artist.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibleItems.map((item) => {
                const isText = item.category === "Lyrics" || item.category === "Poetry";
                const isFree = Boolean(item.is_royalty_free || Number(item.price) === 0);
                return (
                  <div key={item.id} className={`flex flex-col justify-between rounded-xl border p-3 ${theme.cardBg} ${theme.cardBorder}`}>
                    <div>
                      <div className="relative mb-2.5 overflow-hidden rounded-lg bg-black/30">
                        {item.thumbnail_url || item.file_url ? (
                          <img
                            src={item.thumbnail_url || item.file_url || ""}
                            alt={item.title}
                            className="aspect-square w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-square items-center justify-center">{renderIcon(item.category)}</div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (isText) setReadItem(item);
                            else if (item.category === "Cover Art") setViewImageItem(item);
                            else togglePlay(item);
                          }}
                          className="absolute bottom-2 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white"
                        >
                          {isText ? (
                            <BookOpen className="h-4 w-4" />
                          ) : item.category === "Cover Art" ? (
                            <Eye className="h-4 w-4" />
                          ) : playingId === item.id ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4 fill-current" />
                          )}
                        </button>
                      </div>
                      <span className={`text-[10px] font-bold ${theme.accentText}`}>{item.category}</span>
                      <h2 className="truncate text-sm font-bold">{item.title}</h2>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-current/10 pt-2.5">
                      <span className="text-xs font-extrabold">{isFree ? "Free" : `₹${item.price}`}</span>
                      <div className="flex items-center gap-1.5">
                        {!isFree && (
                          <BuyButton
                            amount={Number(item.price) * 100}
                            name="K Studio"
                            description={item.title}
                            customerName={userEmail || undefined}
                            email={userEmail || undefined}
                            creationId={item.id}
                            userId={userId}
                            amountInRupees={Number(item.price)}
                            orderType={`buy_${item.id}`}
                            onBeforeOpen={() => {
                              if (!userEmail && !userId) {
                                router.push("/login?mode=login");
                                return false;
                              }
                              return true;
                            }}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${theme.accentBg}`}
                          >
                            Buy
                          </BuyButton>
                        )}
                        <Link href="/" title="Collab on home" className={`rounded-full border p-1.5 ${theme.buttonOutline}`}>
                          <Handshake className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {readItem && (
        <div className={`fixed inset-0 z-50 flex flex-col ${theme.bg}`}>
          <div className={`flex items-center justify-between border-b px-6 py-4 ${theme.navBg}`}>
            <h2 className="text-lg font-extrabold">{readItem.title}</h2>
            <button onClick={() => setReadItem(null)} className={`rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}>
              <X className="inline h-4 w-4 mr-1" />Close
            </button>
          </div>
          <div className="mx-auto max-w-3xl whitespace-pre-wrap p-6 text-base leading-relaxed">
            {readItem.lyrics_text || "No text available."}
          </div>
        </div>
      )}

      {viewImageItem && (
        <div onClick={() => setViewImageItem(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-6">
          {viewImageItem.file_url && <img src={viewImageItem.file_url} alt={viewImageItem.title} className="max-h-[85vh] rounded-xl object-contain" />}
        </div>
      )}
    </main>
  );
}