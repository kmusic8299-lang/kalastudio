"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Check,
  Download,
  Eye,
  Flame,
  ListMusic,
  MessageSquare,
  MoreVertical,
  Music,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  ShoppingCart,
  SkipBack,
  SkipForward,
  Sparkles,
  User,
  UserPlus,
  Users,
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
  updated_at?: string | null;
};

type ThemeKey = "beat22" | "gold" | "purple" | "white";

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    heroGlow: string;
    navBg: string;
    cardBg: string;
    cardBorder: string;
    rowHover: string;
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    buttonOutline: string;
    dropdownBg: string;
    playerBg: string;
  }
> = {
  beat22: {
    bg: "bg-[#050b1f] text-slate-100",
    heroGlow: "from-sky-500/15 via-blue-600/5 to-transparent",
    navBg: "bg-[#07112e]/90 border-blue-900/50",
    cardBg: "bg-[#0b1636]/90",
    cardBorder: "border-blue-800/40",
    rowHover: "hover:bg-sky-500/10",
    subtleText: "text-slate-400",
    accentText: "text-sky-400",
    accentBg: "bg-sky-500 text-slate-950",
    accentHover: "hover:bg-sky-400",
    buttonOutline: "border-sky-400/20 bg-sky-500/5 text-slate-100 hover:border-sky-400/50",
    dropdownBg: "bg-[#0d1b42] border-blue-800/70 text-slate-100",
    playerBg: "bg-[#07112e]/95 border-sky-500/30",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    heroGlow: "from-amber-500/15 via-yellow-500/5 to-transparent",
    navBg: "bg-zinc-950/95 border-zinc-800",
    cardBg: "bg-zinc-900/90",
    cardBorder: "border-zinc-800",
    rowHover: "hover:bg-amber-400/10",
    subtleText: "text-zinc-400",
    accentText: "text-amber-400",
    accentBg: "bg-amber-400 text-zinc-950",
    accentHover: "hover:bg-amber-300",
    buttonOutline: "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-400/50",
    dropdownBg: "bg-zinc-900 border-zinc-700 text-zinc-100",
    playerBg: "bg-zinc-950/95 border-amber-400/30",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    heroGlow: "from-purple-500/15 via-fuchsia-500/5 to-transparent",
    navBg: "bg-[#140a24]/95 border-purple-900/50",
    cardBg: "bg-[#1a0e30]/90",
    cardBorder: "border-purple-800/40",
    rowHover: "hover:bg-purple-500/15",
    subtleText: "text-purple-200/70",
    accentText: "text-purple-400",
    accentBg: "bg-purple-500 text-white",
    accentHover: "hover:bg-purple-400",
    buttonOutline: "border-purple-700/50 bg-purple-950/40 text-purple-100 hover:border-purple-400/60",
    dropdownBg: "bg-[#20113a] border-purple-700/70 text-purple-50",
    playerBg: "bg-[#140a24]/95 border-purple-500/30",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    heroGlow: "from-blue-500/10 via-sky-400/5 to-transparent",
    navBg: "bg-white/95 border-slate-200",
    cardBg: "bg-white",
    cardBorder: "border-slate-200 shadow-sm",
    rowHover: "hover:bg-slate-100",
    subtleText: "text-slate-500",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600 text-white",
    accentHover: "hover:bg-blue-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-400",
    dropdownBg: "bg-white border-slate-300 text-slate-900 shadow-xl",
    playerBg: "bg-white/95 border-slate-200 shadow-lg",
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

function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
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
  const [showAll, setShowAll] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(120);
  const [copied, setCopied] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [playCounts, setPlayCounts] = useState<Record<number, number>>({});

  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Creation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [readItem, setReadItem] = useState<Creation | null>(null);
  const [viewImageItem, setViewImageItem] = useState<Creation | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("kstudio_theme") as ThemeKey | null;
      if (savedTheme && THEMES[savedTheme]) setThemeKey(savedTheme);

      const savedPlays = localStorage.getItem("kstudio_plays");
      if (savedPlays) setPlayCounts(JSON.parse(savedPlays));

      const savedFollows = JSON.parse(localStorage.getItem("kstudio_follows") || "[]");
      if (Array.isArray(savedFollows) && savedFollows.includes(slug)) {
        setIsFollowing(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [slug]);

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
      setFollowerCount(120 + matched.length * 12);

      const targetUserId = matched[0]?.user_id || (slug.length > 20 ? slug : null);
      if (targetUserId) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("id, email, display_name, avatar_url, bio, updated_at")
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

  const joinedLabel = useMemo(() => {
    const raw = items[items.length - 1]?.created_at;
    if (!raw) return "Joined K Studio";
    const d = new Date(raw);
    return `Joined ${d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })}`;
  }, [items]);

  const totalPlays = useMemo(() => {
    const sum = items.reduce((acc, it) => acc + (playCounts[it.id] || 1), 0);
    return sum >= 1000 ? `${(sum / 1000).toFixed(1)}K` : String(sum);
  }, [items, playCounts]);

  const visibleItems = showAll ? items : items.slice(0, 7);

  const playableTracks = useMemo(
    () =>
      items.filter(
        (c) =>
          (c.category === "Beat" || c.category === "Composition" || c.category === "Sample Pack") &&
          c.file_url
      ),
    [items]
  );

  const toggleFollow = () => {
    if (!userEmail && !userId) {
      router.push("/login?mode=login");
      return;
    }
    const next = !isFollowing;
    setIsFollowing(next);
    setFollowerCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
    try {
      const saved: string[] = JSON.parse(localStorage.getItem("kstudio_follows") || "[]");
      const updated = next ? Array.from(new Set([...saved, slug])) : saved.filter((s) => s !== slug);
      localStorage.setItem("kstudio_follows", JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const playTrack = (item: Creation) => {
    if (item.category === "Lyrics" || item.category === "Poetry") {
      setReadItem(item);
      return;
    }
    if (item.category === "Cover Art") {
      setViewImageItem(item);
      return;
    }
    if (!item.file_url) return;

    if (currentTrack?.id === item.id) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }

    setCurrentTrack(item);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
    setPlayCounts((prev) => {
      const next = { ...prev, [item.id]: (prev[item.id] || 0) + 1 };
      localStorage.setItem("kstudio_plays", JSON.stringify(next));
      return next;
    });

    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.src = item.file_url!;
        audioRef.current.play().catch(() => {});
      }
    }, 50);
  };

  const playNext = () => {
    if (playableTracks.length === 0) return;
    const idx = playableTracks.findIndex((t) => t.id === currentTrack?.id);
    playTrack(playableTracks[(idx + 1) % playableTracks.length]);
  };

  const playPrev = () => {
    if (playableTracks.length === 0) return;
    const idx = playableTracks.findIndex((t) => t.id === currentTrack?.id);
    playTrack(playableTracks[(idx - 1 + playableTracks.length) % playableTracks.length]);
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

  const handleDownload = (item: Creation) => {
    if (!item.file_url) return;
    const a = document.createElement("a");
    a.href = item.file_url;
    a.download = item.title;
    a.target = "_blank";
    a.click();
  };

  return (
    <main className={`min-h-screen ${currentTrack ? "pb-28" : "pb-16"} ${theme.bg}`}>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={playNext}
      />

      {/* K Studio Header */}
      <nav className={`sticky top-0 z-30 border-b backdrop-blur ${theme.navBg}`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className={`inline-flex items-center gap-2 text-xs font-bold sm:text-sm ${theme.subtleText}`}>
            <ArrowLeft className="h-4 w-4" />
            <span>Back to K Studio</span>
          </Link>
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
            <span>Creator Catalog</span>
          </div>
        </div>
      </nav>

      {/* Soft Ambient Banner */}
      <div className={`bg-gradient-to-b ${theme.heroGlow}`}>
        <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
          {/* Profile Bento Layout */}
          <section className={`rounded-3xl border p-5 sm:p-7 ${theme.cardBg} ${theme.cardBorder}`}>
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4 sm:items-center">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-current/20 bg-black/30 sm:h-24 sm:w-24">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={artistName} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <User className={`h-9 w-9 ${theme.accentText}`} />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-xl font-extrabold tracking-tight sm:text-3xl">
                      {artistName}
                    </h1>
                    <BadgeCheck className={`h-5 w-5 ${theme.accentText}`} />
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${theme.accentBg}`}>
                      PRO
                    </span>
                  </div>
                  <p className={`mt-1 max-w-xl text-xs sm:text-sm ${theme.subtleText}`}>
                    {profile?.bio || `Independent creator catalog on K Studio.`}
                  </p>
                  <p className={`mt-1 text-[11px] ${theme.subtleText}`}>{joinedLabel}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFollow}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition ${
                    isFollowing
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                      : `${theme.accentBg} ${theme.accentHover}`
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{isFollowing ? "Following" : "Follow"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickDm}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold ${theme.buttonOutline}`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>DM</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  title="Share Profile"
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${theme.buttonOutline}`}
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Stats Pills */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className={`rounded-2xl border px-4 py-3 ${theme.buttonOutline}`}>
                <div className="flex items-center gap-2 text-xs opacity-75">
                  <Users className="h-4 w-4" />
                  <span>Followers</span>
                </div>
                <p className="mt-1 text-lg font-extrabold">{followerCount}</p>
              </div>
              <div className={`rounded-2xl border px-4 py-3 ${theme.buttonOutline}`}>
                <div className="flex items-center gap-2 text-xs opacity-75">
                  <Play className="h-4 w-4" />
                  <span>Plays</span>
                </div>
                <p className="mt-1 text-lg font-extrabold">{totalPlays}</p>
              </div>
              <div className={`rounded-2xl border px-4 py-3 ${theme.buttonOutline}`}>
                <div className="flex items-center gap-2 text-xs opacity-75">
                  <ListMusic className="h-4 w-4" />
                  <span>Uploads</span>
                </div>
                <p className="mt-1 text-lg font-extrabold">{items.length}</p>
              </div>
              <div className={`rounded-2xl border px-4 py-3 ${theme.buttonOutline}`}>
                <div className="flex items-center gap-2 text-xs opacity-75">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Status</span>
                </div>
                <p className={`mt-1 text-lg font-extrabold ${theme.accentText}`}>Verified</p>
              </div>
            </div>
          </section>

          {/* Split Content: Recognition Rail + Playlist Feed */}
          <div className="grid gap-6 lg:grid-cols-3">
            <aside className={`h-fit rounded-3xl border p-5 ${theme.cardBg} ${theme.cardBorder}`}>
              <p className={`text-[11px] font-bold uppercase tracking-wider ${theme.subtleText}`}>
                Recognition
              </p>
              <div className="mt-3.5 space-y-2.5 text-xs font-semibold sm:text-sm">
                <div className={`flex items-center gap-3 rounded-2xl border p-3 ${theme.buttonOutline}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-black ${theme.accentBg}`}>
                    {totalPlays}
                  </span>
                  <span>{totalPlays}+ Plays Milestone</span>
                </div>
                <Link
                  href="/?collection=Trending"
                  className={`flex items-center justify-between rounded-2xl border p-3 transition ${theme.buttonOutline}`}
                >
                  <span className="flex items-center gap-2.5">
                    <Flame className="h-4 w-4 text-orange-400" />
                    <span>Trending Now</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 opacity-70" />
                </Link>
                <Link
                  href="/?collection=Top%20Picks"
                  className={`flex items-center justify-between rounded-2xl border p-3 transition ${theme.buttonOutline}`}
                >
                  <span className="flex items-center gap-2.5">
                    <ListMusic className={`h-4 w-4 ${theme.accentText}`} />
                    <span>Featured Playlist</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 opacity-70" />
                </Link>
              </div>
            </aside>

            <section className={`rounded-3xl border p-5 lg:col-span-2 ${theme.cardBg} ${theme.cardBorder}`}>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold">Artist Playlist</h2>
                  <p className={`text-xs ${theme.subtleText}`}>Beats, lyrics, compositions &amp; visuals</p>
                </div>
                {items.length > 7 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    <span>{showAll ? "Show Less" : "View All"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {loading ? (
                <p className={`py-8 text-center text-xs ${theme.subtleText}`}>Loading catalog...</p>
              ) : visibleItems.length === 0 ? (
                <p className={`py-8 text-center text-xs ${theme.subtleText}`}>No uploads found for this artist.</p>
              ) : (
                <div className="space-y-2">
                  {visibleItems.map((item, idx) => {
                    const isThisPlaying = currentTrack?.id === item.id && isPlaying;
                    const isFree = Boolean(item.is_royalty_free || Number(item.price) === 0);
                    const isText = item.category === "Lyrics" || item.category === "Poetry";
                    const isMenuOpen = openMenuId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl border border-current/10 px-3 py-2.5 transition ${theme.rowHover} ${
                          isThisPlaying ? "ring-1 ring-current/40" : ""
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`w-5 text-center text-xs font-bold ${theme.subtleText}`}>
                            {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => playTrack(item)}
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${theme.buttonOutline}`}
                          >
                            {isText ? (
                              <BookOpen className="h-4 w-4" />
                            ) : item.category === "Cover Art" ? (
                              <Eye className="h-4 w-4" />
                            ) : isThisPlaying ? (
                              <Pause className={`h-4 w-4 ${theme.accentText}`} />
                            ) : (
                              <Play className="h-4 w-4 fill-current pl-0.5" />
                            )}
                          </button>

                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-black/30">
                            {item.thumbnail_url || item.file_url ? (
                              <img
                                src={item.thumbnail_url || item.file_url || ""}
                                alt={item.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Music className={`h-4 w-4 ${theme.accentText}`} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{item.title}</p>
                            <p className={`flex items-center gap-1 truncate text-[11px] ${theme.subtleText}`}>
                              <span>{artistName}</span>
                              <BadgeCheck className={`h-3 w-3 ${theme.accentText}`} />
                              {item.bpm && <span>• {item.bpm} BPM</span>}
                              <span>• {item.category}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {isFree ? (
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              className={`rounded-full px-3 py-1.5 text-xs font-bold ${theme.accentBg}`}
                            >
                              Free
                            </button>
                          ) : (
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
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${theme.accentBg} ${theme.accentHover}`}
                            >
                              <ShoppingCart className="h-3 w-3" />
                              <span>₹{item.price}</span>
                            </BuyButton>
                          )}

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(isMenuOpen ? null : item.id)}
                              className="rounded-full p-1.5 hover:bg-black/15"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            {isMenuOpen && (
                              <div className={`absolute bottom-full right-0 z-40 mb-1 w-32 rounded-xl border p-1 shadow-xl ${theme.dropdownBg}`}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleDownload(item);
                                    setOpenMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] hover:bg-black/20"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  Download
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleQuickDm();
                                    setOpenMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] hover:bg-black/20"
                                >
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  DM Artist
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {items.length > 7 && (
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className={`mt-4 w-full rounded-full border py-2.5 text-xs font-bold ${theme.buttonOutline}`}
                >
                  {showAll ? "Show Less" : "View All"}
                </button>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Player */}
      {currentTrack && (
        <div className={`fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-lg ${theme.playerBg}`}>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => {
              const t = Number(e.target.value);
              setCurrentTime(t);
              if (audioRef.current) audioRef.current.currentTime = t;
            }}
            className="block h-1 w-full cursor-pointer accent-sky-500"
          />
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-black/35">
                {currentTrack.thumbnail_url ? (
                  <img src={currentTrack.thumbnail_url} alt={currentTrack.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Music className={`h-4 w-4 ${theme.accentText}`} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{currentTrack.title}</p>
                <p className={`truncate text-[10px] ${theme.subtleText}`}>
                  {artistName} {currentTrack.bpm ? `• ${currentTrack.bpm} BPM` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button onClick={playPrev}><SkipBack className="h-4 w-4" /></button>
              <button
                onClick={() => playTrack(currentTrack)}
                className={`flex h-9 w-9 items-center justify-center rounded-full ${theme.accentBg}`}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current pl-0.5" />}
              </button>
              <button onClick={playNext}><SkipForward className="h-4 w-4" /></button>
              <span className={`hidden text-[11px] sm:inline ${theme.subtleText}`}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${theme.accentBg}`}>
              ₹{currentTrack.price}
            </span>
          </div>
        </div>
      )}

      {readItem && (
        <div className={`fixed inset-0 z-50 flex flex-col ${theme.bg}`}>
          <div className={`flex items-center justify-between border-b px-6 py-4 ${theme.navBg}`}>
            <h2 className="text-lg font-extrabold">{readItem.title}</h2>
            <button onClick={() => setReadItem(null)} className={`rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}>
              <X className="mr-1 inline h-4 w-4" />Close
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