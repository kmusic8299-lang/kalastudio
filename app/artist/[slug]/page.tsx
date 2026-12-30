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
  Send,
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

type DmMessage = {
  id: string;
  sender_id?: string | null;
  sender_email?: string | null;
  recipient_handle: string;
  body: string;
  created_at: string;
};

type ThemeKey = "beat22" | "gold" | "purple" | "white";

const FILTER_CATEGORIES = [
  "All",
  "Beat",
  "Composition",
  "Sample Pack",
  "Lyrics",
  "Poetry",
  "Cover Art",
  "Visualiser",
  "Royalty-Free",
];

const QUICK_STARTERS = [
  "Love your sound — open to a collab?",
  "Can we discuss exclusive rights on a beat?",
  "Need a custom cover/visual direction.",
];

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    heroGlow: string;
    navBg: string;
    cardBg: string;
    drawerBg: string;
    cardBorder: string;
    rowHover: string;
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    buttonOutline: string;
    dropdownBg: string;
    playerBg: string;
    inputBg: string;
  }
> = {
  beat22: {
    bg: "bg-[#050b1f] text-slate-100",
    heroGlow: "from-sky-500/15 via-blue-600/5 to-transparent",
    navBg: "bg-[#07112e] border-blue-900/50",
    cardBg: "bg-[#0b1636]",
    drawerBg: "bg-[#07112e]",
    cardBorder: "border-blue-800/40",
    rowHover: "hover:bg-sky-500/10",
    subtleText: "text-slate-400",
    accentText: "text-sky-400",
    accentBg: "bg-sky-500 text-slate-950",
    accentHover: "hover:bg-sky-400",
    buttonOutline:
      "border-sky-400/20 bg-sky-500/5 text-slate-100 hover:border-sky-400/50",
    dropdownBg: "bg-[#0d1b42] border-blue-800/70 text-slate-100",
    playerBg: "bg-[#07112e] border-sky-500/30",
    inputBg: "bg-black/35 border-white/15 text-white placeholder:text-slate-400",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    heroGlow: "from-amber-500/15 via-yellow-500/5 to-transparent",
    navBg: "bg-zinc-950 border-zinc-800",
    cardBg: "bg-zinc-900",
    drawerBg: "bg-zinc-950",
    cardBorder: "border-zinc-800",
    rowHover: "hover:bg-amber-400/10",
    subtleText: "text-zinc-400",
    accentText: "text-amber-400",
    accentBg: "bg-amber-400 text-zinc-950",
    accentHover: "hover:bg-amber-300",
    buttonOutline:
      "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-400/50",
    dropdownBg: "bg-zinc-900 border-zinc-700 text-zinc-100",
    playerBg: "bg-zinc-950 border-amber-400/30",
    inputBg: "bg-black/35 border-zinc-700 text-zinc-100 placeholder:text-zinc-500",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    heroGlow: "from-purple-500/15 via-fuchsia-500/5 to-transparent",
    navBg: "bg-[#140a24] border-purple-900/50",
    cardBg: "bg-[#1a0e30]",
    drawerBg: "bg-[#140a24]",
    cardBorder: "border-purple-800/40",
    rowHover: "hover:bg-purple-500/15",
    subtleText: "text-purple-200/70",
    accentText: "text-purple-400",
    accentBg: "bg-purple-500 text-white",
    accentHover: "hover:bg-purple-400",
    buttonOutline:
      "border-purple-700/50 bg-purple-950/40 text-purple-100 hover:border-purple-400/60",
    dropdownBg: "bg-[#20113a] border-purple-700/70 text-purple-50",
    playerBg: "bg-[#140a24] border-purple-500/30",
    inputBg:
      "bg-black/35 border-purple-700/60 text-purple-50 placeholder:text-purple-300/50",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    heroGlow: "from-blue-500/10 via-sky-400/5 to-transparent",
    navBg: "bg-white border-slate-200",
    cardBg: "bg-white",
    drawerBg: "bg-white",
    cardBorder: "border-slate-200 shadow-sm",
    rowHover: "hover:bg-slate-100",
    subtleText: "text-slate-500",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600 text-white",
    accentHover: "hover:bg-blue-500",
    buttonOutline:
      "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-400",
    dropdownBg: "bg-white border-slate-300 text-slate-900 shadow-xl",
    playerBg: "bg-white border-slate-200 shadow-lg",
    inputBg:
      "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500",
  },
};

function getArtistDisplayName(item: Creation): string {
  if (item.artist_name && item.artist_name.trim()) return item.artist_name.trim();
  if (item.user_email && item.user_email.includes("@"))
    return item.user_email.split("@")[0];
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

function formatMsgTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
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

  // Right-side full-height DM drawer state + independent pane focus
  const [dmOpen, setDmOpen] = useState(false);
  const [activePane, setActivePane] = useState<"left" | "right">("right");
  const [dmMessages, setDmMessages] = useState<DmMessage[]>([]);
  const [dmInput, setDmInput] = useState("");
  const [dmSending, setDmSending] = useState(false);
  const [dmError, setDmError] = useState<string | null>(null);
  const dmBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("kstudio_theme") as ThemeKey | null;
      if (savedTheme && THEMES[savedTheme]) setThemeKey(savedTheme);

      const savedPlays = localStorage.getItem("kstudio_plays");
      if (savedPlays) setPlayCounts(JSON.parse(savedPlays));

      const savedFollows = JSON.parse(
        localStorage.getItem("kstudio_follows") || "[]"
      );
      if (Array.isArray(savedFollows) && savedFollows.includes(slug)) {
        setIsFollowing(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [slug]);

  // Lock page/body scroll whenever DM drawer or readers are open
  useEffect(() => {
    if (!dmOpen && !readItem && !viewImageItem) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [dmOpen, readItem, viewImageItem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewImageItem(null);
        setReadItem(null);
        setDmOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
          c.user_email &&
          c.user_email.split("@")[0].toLowerCase() === slug.toLowerCase();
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
    profile?.display_name ||
    (items[0] ? getArtistDisplayName(items[0]) : slug || "Artist");
  const artistEmail = profile?.email || items[0]?.user_email || null;
  const recipientHandle = (artistEmail || slug || artistName).toLowerCase();

  const artistRoles = useMemo(() => {
    const roles: string[] = [];
    const cats = new Set(items.map((i) => i.category));
    if (cats.has("Beat") || cats.has("Sample Pack")) roles.push("Producer");
    if (cats.has("Lyrics")) roles.push("Lyricist");
    if (cats.has("Composition")) roles.push("Composer");
    if (cats.has("Poetry")) roles.push("Poet");
    if (cats.has("Cover Art") || cats.has("Visualiser"))
      roles.push("Visual Artist");
    return roles.length ? roles : ["Creator"];
  }, [items]);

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

  const availableFilters = useMemo(() => {
    const present = new Set(items.map((i) => i.category));
    if (items.some((i) => i.is_royalty_free || Number(i.price) === 0)) {
      present.add("Royalty-Free");
    }
    const dynamic = FILTER_CATEGORIES.filter(
      (cat) => cat === "All" || present.has(cat)
    );
    return dynamic.length > 1 ? dynamic : FILTER_CATEGORIES;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return items;
    if (selectedCategory === "Royalty-Free") {
      return items.filter(
        (i) => i.is_royalty_free || Number(i.price) === 0
      );
    }
    return items.filter((i) => i.category === selectedCategory);
  }, [items, selectedCategory]);

  const visibleItems = showAll ? filteredItems : filteredItems.slice(0, 18);

  const playableTracks = useMemo(
    () =>
      items.filter(
        (c) =>
          (c.category === "Beat" ||
            c.category === "Composition" ||
            c.category === "Sample Pack") &&
          c.file_url
      ),
    [items]
  );

  const loadMessages = async () => {
    setDmError(null);
    let localThread: DmMessage[] = [];
    try {
      const saved = JSON.parse(localStorage.getItem("kstudio_dms") || "[]");
      if (Array.isArray(saved)) {
        localThread = saved
          .filter(
            (m: any) =>
              (m.recipient || "").toLowerCase() === recipientHandle ||
              (m.recipient_handle || "").toLowerCase() === recipientHandle
          )
          .map((m: any, i: number) => ({
            id: m.id || `local-${i}`,
            sender_email: m.sender || m.sender_email || "me",
            recipient_handle: recipientHandle,
            body: m.body || "",
            created_at: m.createdAt || m.created_at || new Date().toISOString(),
          }));
      }
    } catch {
      // ignore storage errors
    }

    try {
      const { data, error } = await supabase
        .from("messages")
        .select(
          "id, sender_id, sender_email, recipient_handle, body, created_at"
        )
        .order("created_at", { ascending: true })
        .limit(100);

      if (!error && data) {
        const relevant = (data as DmMessage[]).filter((m) => {
          const rec = (m.recipient_handle || "").toLowerCase();
          const snd = (m.sender_email || "").toLowerCase();
          return (
            rec === recipientHandle ||
            (userEmail &&
              snd === userEmail.toLowerCase() &&
              rec === recipientHandle)
          );
        });
        if (relevant.length > 0) {
          setDmMessages(relevant);
          return;
        }
      }
    } catch {
      // fallback to local
    }

    setDmMessages(localThread);
  };

  const openDmChat = async () => {
    if (!userEmail && !userId) {
      router.push("/login?mode=login");
      return;
    }
    setActivePane("right");
    setDmOpen(true);
    await loadMessages();
  };

  useEffect(() => {
    if (dmOpen) {
      setTimeout(
        () => dmBottomRef.current?.scrollIntoView({ behavior: "smooth" }),
        50
      );
    }
  }, [dmOpen, dmMessages.length]);

  const dispatchDmText = async (text: string) => {
    if (!text.trim()) return;
    setDmSending(true);
    setDmError(null);

    const optimistic: DmMessage = {
      id: `${Date.now()}`,
      sender_id: userId,
      sender_email: userEmail || "me",
      recipient_handle: recipientHandle,
      body: text.trim(),
      created_at: new Date().toISOString(),
    };

    setDmMessages((prev) => [...prev, optimistic]);
    setDmInput("");

    try {
      const existing = JSON.parse(localStorage.getItem("kstudio_dms") || "[]");
      existing.push({
        id: optimistic.id,
        sender: optimistic.sender_email,
        recipient: recipientHandle,
        body: optimistic.body,
        createdAt: optimistic.created_at,
      });
      localStorage.setItem("kstudio_dms", JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }

    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: userId,
        sender_email: userEmail,
        recipient_handle: recipientHandle,
        body: optimistic.body,
      });
      if (error) {
        setDmError("Saved locally; DB sync pending.");
      }
    } catch {
      setDmError("Saved locally; DB sync pending.");
    }

    setDmSending(false);
  };

  const sendDm = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchDmText(dmInput);
  };

  const toggleFollow = () => {
    if (!userEmail && !userId) {
      router.push("/login?mode=login");
      return;
    }
    const next = !isFollowing;
    setIsFollowing(next);
    setFollowerCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
    try {
      const saved: string[] = JSON.parse(
        localStorage.getItem("kstudio_follows") || "[]"
      );
      const updated = next
        ? Array.from(new Set([...saved, slug]))
        : saved.filter((s) => s !== slug);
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
    playTrack(
      playableTracks[(idx - 1 + playableTracks.length) % playableTracks.length]
    );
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

  const handleDownload = (item: Creation) => {
    if (!item.file_url) return;
    const a = document.createElement("a");
    a.href = item.file_url;
    a.download = item.title;
    a.target = "_blank";
    a.click();
  };

  const activateLeft = () => {
    if (dmOpen) setActivePane("left");
  };

  const activateRight = () => {
    if (dmOpen) setActivePane("right");
  };

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={playNext}
      />

      {/* Left Side: Artist Profile Pane (clickable & scrollable independently) */}
      <main
        onMouseDown={activateLeft}
        onMouseEnter={activateLeft}
        onTouchStart={activateLeft}
        data-active-pane={dmOpen && activePane === "left" ? "true" : "false"}
        className={`transition-[padding] duration-200 overscroll-contain ${
          currentTrack ? "pb-24" : "pb-12"
        } ${dmOpen ? "md:pr-[420px] h-screen overflow-y-auto" : "min-h-screen"}`}
      >
        <nav className={`sticky top-0 z-30 border-b ${theme.navBg}`}>
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
            <Link
              href="/"
              className={`inline-flex items-center gap-2 text-xs font-bold ${theme.subtleText}`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to K Studio</span>
            </Link>
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Sparkles className={`h-4 w-4 ${theme.accentText}`} />
              <span>Creator Catalog</span>
            </div>
          </div>
        </nav>

        <div className={`bg-gradient-to-b ${theme.heroGlow}`}>
          <div className="mx-auto max-w-6xl space-y-4 px-3 pt-4 sm:px-4">
            {/* Compact Profile Card */}
            <section
              className={`rounded-2xl border p-4 sm:p-5 ${theme.cardBg} ${theme.cardBorder}`}
            >
              <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3.5 sm:items-center">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-current/20 bg-black/30 sm:h-20 sm:w-20">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={artistName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <User className={`h-8 w-8 ${theme.accentText}`} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-2xl">
                        {artistName}
                      </h1>
                      <BadgeCheck className={`h-4 w-4 ${theme.accentText}`} />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${theme.accentBg}`}
                      >
                        PRO
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {artistRoles.map((role) => (
                        <span
                          key={role}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${theme.buttonOutline}`}
                        >
                          {role}
                        </span>
                      ))}
                    </div>

                    <p
                      className={`mt-1 line-clamp-1 text-xs ${theme.subtleText}`}
                    >
                      {profile?.bio ||
                        "Independent creator catalog on K Studio."}{" "}
                      • {joinedLabel}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleFollow}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                      isFollowing
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                        : `${theme.accentBg} ${theme.accentHover}`
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{isFollowing ? "Following" : "Follow"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openDmChat}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>DM</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    title="Share Profile"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border ${theme.buttonOutline}`}
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Extra-compact Stats Strip */}
              <div className="mt-3.5 grid grid-cols-4 gap-2">
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${theme.buttonOutline}`}
                >
                  <Users className="h-3.5 w-3.5 opacity-75" />
                  <span className="font-extrabold">{followerCount}</span>
                  <span className="hidden text-[11px] opacity-70 sm:inline">
                    Followers
                  </span>
                </div>
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${theme.buttonOutline}`}
                >
                  <Play className="h-3.5 w-3.5 opacity-75" />
                  <span className="font-extrabold">{totalPlays}</span>
                  <span className="hidden text-[11px] opacity-70 sm:inline">
                    Plays
                  </span>
                </div>
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${theme.buttonOutline}`}
                >
                  <ListMusic className="h-3.5 w-3.5 opacity-75" />
                  <span className="font-extrabold">{items.length}</span>
                  <span className="hidden text-[11px] opacity-70 sm:inline">
                    Uploads
                  </span>
                </div>
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${theme.buttonOutline}`}
                >
                  <ShieldCheck className={`h-3.5 w-3.5 ${theme.accentText}`} />
                  <span className={`font-extrabold ${theme.accentText}`}>
                    Verified
                  </span>
                </div>
              </div>
            </section>

            {/* Split Content */}
            <div className="grid gap-4 lg:grid-cols-4">
              <aside
                className={`h-fit rounded-2xl border p-4 ${theme.cardBg} ${theme.cardBorder}`}
              >
                <p
                  className={`text-[10px] font-bold uppercase tracking-wider ${theme.subtleText}`}
                >
                  Recognition
                </p>
                <div className="mt-2.5 space-y-2 text-xs font-semibold">
                  <div
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${theme.buttonOutline}`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-black ${theme.accentBg}`}
                    >
                      {totalPlays}
                    </span>
                    <span>{totalPlays}+ Plays Milestone</span>
                  </div>
                  <Link
                    href="/?collection=Trending"
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 transition ${theme.buttonOutline}`}
                  >
                    <span className="flex items-center gap-2">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      <span>Trending Now</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </Link>
                  <Link
                    href="/?collection=Top%20Picks"
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 transition ${theme.buttonOutline}`}
                  >
                    <span className="flex items-center gap-2">
                      <ListMusic className={`h-3.5 w-3.5 ${theme.accentText}`} />
                      <span>Featured Playlist</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </Link>
                </div>
              </aside>

              <section
                className={`rounded-2xl border p-4 lg:col-span-3 ${theme.cardBg} ${theme.cardBorder}`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold">Artist Playlist</h2>
                    <p className={`text-[11px] ${theme.subtleText}`}>
                      Showing {visibleItems.length} of {filteredItems.length}{" "}
                      items
                    </p>
                  </div>
                  {filteredItems.length > 18 && (
                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => !prev)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${theme.buttonOutline}`}
                    >
                      <span>{showAll ? "Show Less" : "View All"}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Category Filters */}
                <div className="mb-3.5 flex flex-wrap gap-1.5">
                  {availableFilters.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setShowAll(false);
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        selectedCategory === cat
                          ? theme.accentBg
                          : `border ${theme.buttonOutline}`
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <p className={`py-8 text-center text-xs ${theme.subtleText}`}>
                    Loading catalog...
                  </p>
                ) : visibleItems.length === 0 ? (
                  <p className={`py-8 text-center text-xs ${theme.subtleText}`}>
                    No items in this filter.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {visibleItems.map((item, idx) => {
                      const isThisPlaying =
                        currentTrack?.id === item.id && isPlaying;
                      const isFree = Boolean(
                        item.is_royalty_free || Number(item.price) === 0
                      );
                      const isText =
                        item.category === "Lyrics" || item.category === "Poetry";
                      const isMenuOpen = openMenuId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-2.5 rounded-xl border border-current/10 px-2.5 py-1.5 transition ${
                            theme.rowHover
                          } ${isThisPlaying ? "ring-1 ring-current/40" : ""}`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`w-4 text-center text-[11px] font-bold ${theme.subtleText}`}
                            >
                              {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => playTrack(item)}
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${theme.buttonOutline}`}
                            >
                              {isText ? (
                                <BookOpen className="h-3.5 w-3.5" />
                              ) : item.category === "Cover Art" ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : isThisPlaying ? (
                                <Pause
                                  className={`h-3.5 w-3.5 ${theme.accentText}`}
                                />
                              ) : (
                                <Play className="h-3.5 w-3.5 fill-current pl-0.5" />
                              )}
                            </button>

                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-black/30">
                              {item.thumbnail_url || item.file_url ? (
                                <img
                                  src={item.thumbnail_url || item.file_url || ""}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Music
                                    className={`h-3.5 w-3.5 ${theme.accentText}`}
                                  />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold sm:text-sm">
                                {item.title}
                              </p>
                              <p
                                className={`flex items-center gap-1 truncate text-[10px] ${theme.subtleText}`}
                              >
                                <span>{artistName}</span>
                                <BadgeCheck
                                  className={`h-3 w-3 ${theme.accentText}`}
                                />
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
                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${theme.accentBg}`}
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
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${theme.accentBg} ${theme.accentHover}`}
                              >
                                <ShoppingCart className="h-3 w-3" />
                                <span>₹{item.price}</span>
                              </BuyButton>
                            )}

                            <div className="relative">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId(isMenuOpen ? null : item.id)
                                }
                                className="rounded-full p-1 hover:bg-black/15"
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                              </button>
                              {isMenuOpen && (
                                <div
                                  className={`absolute bottom-full right-0 z-40 mb-1 w-32 rounded-xl border p-1 shadow-xl ${theme.dropdownBg}`}
                                >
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
                                      setOpenMenuId(null);
                                      openDmChat();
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

                {filteredItems.length > 18 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className={`mt-3.5 w-full rounded-full border py-2 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    {showAll ? "Show Less" : `View All (${filteredItems.length})`}
                  </button>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Player */}
      {currentTrack && (
        <div
          onMouseDown={activateLeft}
          onMouseEnter={activateLeft}
          className={`fixed bottom-0 left-0 z-40 border-t transition-[right] duration-200 ${
            dmOpen ? "md:right-[420px] right-0" : "right-0"
          } ${theme.playerBg}`}
        >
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
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-black/35">
                {currentTrack.thumbnail_url ? (
                  <img
                    src={currentTrack.thumbnail_url}
                    alt={currentTrack.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Music className={`h-4 w-4 ${theme.accentText}`} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">
                  {currentTrack.title}
                </p>
                <p className={`truncate text-[10px] ${theme.subtleText}`}>
                  {artistName}{" "}
                  {currentTrack.bpm ? `• ${currentTrack.bpm} BPM` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button onClick={playPrev}>
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={() => playTrack(currentTrack)}
                className={`flex h-8 w-8 items-center justify-center rounded-full ${theme.accentBg}`}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 fill-current pl-0.5" />
                )}
              </button>
              <button onClick={playNext}>
                <SkipForward className="h-4 w-4" />
              </button>
              <span className={`hidden text-[11px] sm:inline ${theme.subtleText}`}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${theme.accentBg}`}
            >
              ₹{currentTrack.price}
            </span>
          </div>
        </div>
      )}

      {/* Right-Side Solid Full-Height DM Drawer (clickable & scrollable independently) */}
      {dmOpen && (
        <aside
          onMouseDown={activateRight}
          onMouseEnter={activateRight}
          onTouchStart={activateRight}
          data-active-pane={activePane === "right" ? "true" : "false"}
          className={`fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l shadow-2xl overscroll-contain ${theme.drawerBg} ${theme.cardBorder}`}
        >
          <div
            className={`flex shrink-0 items-center justify-between border-b px-4 py-3.5 ${theme.navBg}`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-current/20 bg-black/35">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={artistName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className={`h-5 w-5 ${theme.accentText}`} />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h3 className="truncate text-sm font-extrabold">
                    {artistName}
                  </h3>
                  <BadgeCheck
                    className={`h-3.5 w-3.5 shrink-0 ${theme.accentText}`}
                  />
                </div>
                <p className={`truncate text-[11px] ${theme.subtleText}`}>
                  {artistRoles.slice(0, 2).join(" • ")} • Studio DM
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDmOpen(false)}
              className={`rounded-full border p-2 ${theme.buttonOutline}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 overscroll-contain">
            {dmMessages.length === 0 ? (
              <div
                className={`rounded-2xl border p-4 text-center ${theme.buttonOutline}`}
              >
                <p className="text-xs font-bold">
                  Start a session thread with {artistName}
                </p>
                <p className={`mt-1 text-[11px] ${theme.subtleText}`}>
                  Share links, BPM notes, or collab ideas directly.
                </p>
              </div>
            ) : (
              dmMessages.map((m) => {
                const mine =
                  (userEmail &&
                    m.sender_email?.toLowerCase() === userEmail.toLowerCase()) ||
                  m.sender_email === "me" ||
                  (userId && m.sender_id === userId);
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      mine ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                        mine
                          ? `${theme.accentBg} rounded-br-sm`
                          : `border rounded-bl-sm ${theme.buttonOutline}`
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">
                        {m.body}
                      </p>
                    </div>
                    <span className={`mt-1 px-1 text-[10px] ${theme.subtleText}`}>
                      {formatMsgTime(m.created_at)}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={dmBottomRef} />
          </div>

          {dmError && (
            <p className="px-4 pb-1 text-[11px] text-amber-400">{dmError}</p>
          )}

          <div className="shrink-0 border-t border-current/10 p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK_STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => dispatchDmText(starter)}
                  className={`rounded-full border px-2.5 py-1 text-left text-[10px] font-semibold transition ${theme.buttonOutline}`}
                >
                  {starter}
                </button>
              ))}
            </div>
            <form onSubmit={sendDm} className="flex items-center gap-2">
              <input
                type="text"
                value={dmInput}
                onChange={(e) => setDmInput(e.target.value)}
                placeholder={`Message ${artistName}...`}
                className={`flex-1 rounded-full border px-4 py-2.5 text-xs outline-none ${theme.inputBg}`}
              />
              <button
                type="submit"
                disabled={dmSending || !dmInput.trim()}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50 ${theme.accentBg}`}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </aside>
      )}

      {/* Lyrics / Poetry Single-Scrollbar Reader */}
      {readItem && (
        <div className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${theme.bg}`}>
          <div
            className={`flex shrink-0 items-center justify-between border-b px-4 py-3 sm:px-6 sm:py-4 ${theme.navBg}`}
          >
            <div className="min-w-0 pr-3">
              <h2 className="truncate text-base font-extrabold sm:text-lg">
                {readItem.title}
              </h2>
              <p className={`text-xs ${theme.subtleText}`}>
                {artistName} • {readItem.category}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReadItem(null)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <div className="mx-auto max-w-3xl whitespace-pre-wrap pb-16 text-base leading-relaxed">
              {readItem.lyrics_text || "No text available."}
            </div>
          </div>
        </div>
      )}

      {/* Cover Art Viewer with Back / Close Button */}
      {viewImageItem && (
        <div
          onClick={() => setViewImageItem(null)}
          className="fixed inset-0 z-50 flex flex-col bg-black/95"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex shrink-0 items-center justify-between border-b border-white/15 bg-black/80 px-4 py-3 text-white"
          >
            <div className="min-w-0 pr-3">
              <p className="truncate text-sm font-bold">{viewImageItem.title}</p>
              <p className="text-[11px] text-slate-400">
                {artistName} • Cover Art
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewImageItem(null)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 sm:p-6">
            {viewImageItem.file_url && (
              <img
                src={viewImageItem.file_url}
                alt={viewImageItem.title}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[82vh] max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}