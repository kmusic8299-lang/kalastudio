"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ItemRowCarousel from "@/components/ItemRowCarousel";
import BuyButton from "@/components/BuyButton";
import {
  Sparkles,
  Plus,
  Search,
  Music,
  Feather,
  Image as ImageIcon,
  Layers,
  Video,
  Heart,
  Eye,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  ListOrdered,
  Volume2,
  VolumeX,
  BookOpen,
  Share2,
  Handshake,
  LogIn,
  LogOut,
  UserPlus,
  X,
  Check,
  CheckCircle2,
  Disc3,
  Radio,
  Mic,
  ShoppingCart,
  Send,
  Pencil,
  Palette,
  ChevronDown,
  Trash2,
  HelpCircle,
  CreditCard,
  QrCode,
  Building2,
  Smartphone,
  MoreVertical,
  Bell,
  User,
  Settings,
  Shield,
  FileText,
  ArrowLeft,
  LayoutGrid,
  List,
  Bookmark,
  Crown,
  KeyRound,
  MessageSquare,
  Bug,
  Ban,
  Flag,
  Trophy,
  ExternalLink,
  Maximize2,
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

type OrderRow = {
  id: number;
  creation_id: number | null;
  buyer_email: string | null;
  amount: number;
  type: string;
  status: string;
  created_at: string;
};

type ProfileMeta = {
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  provider: string;
};

type DmMessage = {
  id: string;
  sender: string;
  recipient: string;
  body: string;
  createdAt: string;
};

type NotificationItem = {
  id: string;
  text: string;
  read: boolean;
};

type LicenseTier = {
  id: "wav" | "stems" | "exclusive";
  name: string;
  badge?: string;
  price: number;
  originalPrice: number;
  subtitle: string;
  desc: string;
  fileFormat: string;
  usageRights: string;
  masterRecordings: string;
};

type ThemeKey = "pink" | "emerald" | "gold" | "purple" | "white";
type PlayMode = "order" | "repeat" | "shuffle";
type PaymentMethod = "upi" | "qr" | "card" | "netbanking";
type PlaylistStyle =
  | "Curated Mix"
  | "Beat"
  | "Lyrics"
  | "Poetry"
  | "Composition"
  | "Cover Art"
  | "Visualiser"
  | "Sample Pack";

type CollectionTitle =
  | "Top Picks"
  | "Trending"
  | "Top 10 of the Week"
  | "Royalty-Free"
  | "Recommended for You"
  | "New";

type DiscoveryView = {
  title: CollectionTitle;
  style: PlaylistStyle;
};

type MenuState = {
  key: string;
  item: Creation;
  artistName: string;
  top: number;
  left: number;
};

const THEME_CYCLE: ThemeKey[] = ["pink", "emerald", "gold", "purple", "white"];

const CATEGORIES = [
  "All",
  "Beat",
  "Lyrics",
  "Poetry",
  "Composition",
  "Cover Art",
  "Visualiser",
  "Sample Pack",
  "Royalty-Free",
];

const GENRE_OPTIONS = [
  "Acoustic",
  "Afro",
  "Afro Beat",
  "Afro Pop",
  "Alternative",
  "Boom Bap",
  "Chillhop",
  "Classical",
  "Cloud Rap",
  "Dancehall",
  "Desi Hip Hop",
  "Drill",
  "Electronic",
  "Emo Rap",
  "Folk",
  "Funk",
  "Hip Hop",
  "Indie",
  "Jazz",
  "Lo-Fi",
  "Phonk",
  "Pop",
  "Punjabi",
  "R&B",
  "Reggaeton",
  "Rock",
  "Soul",
  "Synthwave",
  "Trap",
];

const PRICE_OPTIONS = [
  "Free / Royalty-Free",
  "Under ₹1,000",
  "₹1,000 - ₹3,000",
  "₹3,000 - ₹5,000",
  "₹5,000+",
];

const BPM_OPTIONS = [
  "Under 60",
  "60 - 90",
  "91 - 110",
  "111 - 130",
  "131 - 150",
  "151 - 170",
  "171+",
];

const DEFAULT_MOODS = [
  "Aggressive",
  "Atmospheric",
  "Chill",
  "Dark",
  "Dreamy",
  "Emotional",
  "Energetic",
  "Happy",
  "Melancholic",
  "Romantic",
  "Sad",
  "Uplifting",
];

const ALL_KEYS = [
  "C Major",
  "C Minor",
  "C# Major",
  "C# Minor",
  "D Major",
  "D Minor",
  "D# Major",
  "D# Minor",
  "E Major",
  "E Minor",
  "F Major",
  "F Minor",
  "F# Major",
  "F# Minor",
  "G Major",
  "G Minor",
  "G# Major",
  "G# Minor",
  "A Major",
  "A Minor",
  "A# Major",
  "A# Minor",
  "B Major",
  "B Minor",
];

const PLAYLIST_STYLES: PlaylistStyle[] = [
  "Curated Mix",
  "Beat",
  "Lyrics",
  "Poetry",
  "Composition",
  "Cover Art",
  "Visualiser",
  "Sample Pack",
];

const ALL_COLLECTIONS: { title: CollectionTitle; subtitle: string }[] = [
  { title: "Top Picks", subtitle: "Highest-valued studio releases" },
  { title: "Trending", subtitle: "Most played right now" },
  { title: "Top 10 of the Week", subtitle: "Weekly breakout charts" },
  { title: "Royalty-Free", subtitle: "Clearance-friendly creative assets" },
  { title: "Recommended for You", subtitle: "Matched to your taste & saves" },
  { title: "New", subtitle: "Latest uploads across Fanqart" },
];

const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Starter",
    price: "₹0 / mo",
    perks: ["Browse & preview all assets", "Basic DMs & bug reports", "Standard WAV licensing"],
  },
  {
    id: "creator",
    name: "Creator Pass",
    price: "₹499 / mo",
    badge: "Popular",
    perks: ["Royalty-Free bundle access", "Priority collab & compose pitches", "2x upgrade perk credits"],
  },
  {
    id: "pro",
    name: "Studio Pro",
    price: "₹1,499 / mo",
    perks: ["Funding grant eligibility", "Unlimited pitches & DM security", "Featured trending artist boost"],
  },
];

const FUNDED_COLLABS = [
  {
    id: "fc-1",
    title: "Monsoon Cipher EP",
    duo: "Arjun x Meera",
    grant: "₹50,000 Grant",
    summary: "Funded for studio stems, cover art direction, and visualiser rollout.",
  },
  {
    id: "fc-2",
    title: "Midnight Brass Suite",
    duo: "Kabir x Sana",
    grant: "₹35,000 Grant",
    summary: "Selected for live composition arrangement and spatial mastering.",
  },
  {
    id: "fc-3",
    title: "Paper Lanterns Poetry Film",
    duo: "Rohan x Ananya",
    grant: "₹25,000 Grant",
    summary: "Spoken poetry paired with custom visualiser frames.",
  },
];

const THEMES: Record<
  ThemeKey,
  {
    name: string;
    isLight: boolean;
    bg: string;
    navBg: string;
    cardBg: string;
    cardBorder: string;
    inputBg: string;
    dropdownBg: string;
    solidDrawerBg: string;
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    playerBg: string;
    chipInactive: string;
    buttonOutline: string;
  }
> = {
  pink: {
    name: "Neon Pink",
    isLight: false,
    bg: "bg-[#170713] text-pink-50",
    navBg: "bg-[#220a1c]/95 border-pink-900/60",
    cardBg: "bg-[#2b0e24]",
    cardBorder: "border-pink-900/50 hover:border-pink-500/70",
    inputBg: "bg-black/35 border-pink-900/60 text-pink-50 placeholder:text-pink-200/50",
    dropdownBg: "bg-[#33112b] border-pink-700/70 text-pink-50",
    solidDrawerBg: "bg-[#220a1c] border-pink-800/80 text-pink-50",
    subtleText: "text-pink-200/75",
    accentText: "text-pink-400",
    accentBg: "bg-pink-500 text-white",
    accentHover: "hover:bg-pink-400",
    playerBg: "bg-[#220a1c]/95 border-pink-900/60",
    chipInactive: "border-pink-900/60 bg-black/25 text-pink-200 hover:border-pink-500/60",
    buttonOutline: "border-pink-800/70 bg-black/25 text-pink-100 hover:border-pink-400",
  },
  emerald: {
    name: "Emerald Green",
    isLight: false,
    bg: "bg-[#051612] text-emerald-50",
    navBg: "bg-[#08211b]/95 border-emerald-900/60",
    cardBg: "bg-[#0d2d25]",
    cardBorder: "border-emerald-900/50 hover:border-emerald-500/70",
    inputBg: "bg-black/35 border-emerald-900/60 text-emerald-50 placeholder:text-emerald-200/50",
    dropdownBg: "bg-[#10382e] border-emerald-700/70 text-emerald-50",
    solidDrawerBg: "bg-[#08211b] border-emerald-800/80 text-emerald-50",
    subtleText: "text-emerald-200/75",
    accentText: "text-emerald-400",
    accentBg: "bg-emerald-500 text-slate-950",
    accentHover: "hover:bg-emerald-400",
    playerBg: "bg-[#08211b]/95 border-emerald-900/60",
    chipInactive: "border-emerald-900/60 bg-black/25 text-emerald-200 hover:border-emerald-500/60",
    buttonOutline: "border-emerald-800/70 bg-black/25 text-emerald-100 hover:border-emerald-400",
  },
  gold: {
    name: "Dark Gold",
    isLight: false,
    bg: "bg-zinc-950 text-zinc-100",
    navBg: "bg-zinc-950/95 border-zinc-800",
    cardBg: "bg-zinc-900",
    cardBorder: "border-zinc-800 hover:border-zinc-600",
    inputBg: "bg-black/35 border-zinc-800 text-zinc-100 placeholder:text-zinc-500",
    dropdownBg: "bg-zinc-900 border-zinc-700 text-zinc-100",
    solidDrawerBg: "bg-zinc-950 border-zinc-800 text-zinc-100",
    subtleText: "text-zinc-400",
    accentText: "text-amber-400",
    accentBg: "bg-amber-400 text-zinc-950",
    accentHover: "hover:bg-amber-300",
    playerBg: "bg-zinc-950/95 border-zinc-800",
    chipInactive: "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600",
    buttonOutline: "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500",
  },
  purple: {
    name: "Deep Purple",
    isLight: false,
    bg: "bg-[#0d0618] text-purple-50",
    navBg: "bg-[#140a24]/95 border-purple-900/50",
    cardBg: "bg-[#1a0e30]",
    cardBorder: "border-purple-900/50 hover:border-purple-500/60",
    inputBg: "bg-black/35 border-purple-900/60 text-purple-50 placeholder:text-purple-300/50",
    dropdownBg: "bg-[#20113a] border-purple-700/70 text-purple-50",
    solidDrawerBg: "bg-[#140a24] border-purple-800/80 text-purple-50",
    subtleText: "text-purple-200/70",
    accentText: "text-purple-400",
    accentBg: "bg-purple-500 text-white",
    accentHover: "hover:bg-purple-400",
    playerBg: "bg-[#140a24]/95 border-purple-900/60",
    chipInactive: "border-purple-900/60 bg-black/25 text-purple-200 hover:border-purple-500/60",
    buttonOutline: "border-purple-800/70 bg-black/25 text-purple-100 hover:border-purple-400",
  },
  white: {
    name: "Light White",
    isLight: true,
    bg: "bg-slate-50 text-slate-900",
    navBg: "bg-white/95 border-slate-200",
    cardBg: "bg-white",
    cardBorder: "border-slate-200 hover:border-slate-400 shadow-sm",
    inputBg: "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500",
    dropdownBg: "bg-white border-slate-300 text-slate-900 shadow-xl",
    solidDrawerBg: "bg-white border-slate-300 text-slate-900",
    subtleText: "text-slate-500",
    accentText: "text-emerald-600",
    accentBg: "bg-emerald-600 text-white",
    accentHover: "hover:bg-emerald-500",
    playerBg: "bg-white/95 border-slate-200 shadow-lg",
    chipInactive: "border-slate-300 bg-white text-slate-700 hover:border-slate-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500",
  },
};

function normalizeThemeKey(raw: string | null): ThemeKey {
  if (!raw) return "pink";
  if (raw === "beat22" || raw === "midnight") return "pink";
  if (raw in THEMES) return raw as ThemeKey;
  return "pink";
}

function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function getArtistDisplayName(item: Creation): string {
  if (item.artist_name && item.artist_name.trim()) return item.artist_name.trim();
  if (item.user_email && item.user_email.includes("@")) return item.user_email.split("@")[0];
  return "Fanqart Artist";
}

function getArtistSlug(item: Creation): string {
  const base = getArtistDisplayName(item)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return item.user_id || base || "artist";
}

function isRoyaltyFreeItem(item: Creation): boolean {
  return Boolean(item.is_royalty_free || Number(item.price) === 0 || item.rights === "Royalty-Free");
}

export default function Home() {
  const router = useRouter();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [discoveryView, setDiscoveryView] = useState<DiscoveryView | null>(null);
  const [collectionLayout, setCollectionLayout] = useState<"grid" | "list">("list");
  const [savedCollections, setSavedCollections] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [menuState, setMenuState] = useState<MenuState | null>(null);

  const [profile, setProfile] = useState<ProfileMeta>({
    displayName: "",
    avatarUrl: null,
    bio: "",
    provider: "email",
  });
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editBio, setEditBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [orders, setOrders] = useState<OrderRow[]>([]);

  const [showPlansModal, setShowPlansModal] = useState(false);
  const [activePlanId, setActivePlanId] = useState<string>("free");

  const [showDmDrawer, setShowDmDrawer] = useState(false);
  const [dmRecipient, setDmRecipient] = useState("");
  const [dmDraft, setDmDraft] = useState("");
  const [dmMessages, setDmMessages] = useState<DmMessage[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [dmTimestamps, setDmTimestamps] = useState<number[]>([]);
  const [dmNotice, setDmNotice] = useState<string | null>(null);

  const [showPerksModal, setShowPerksModal] = useState(false);
  const [perkCredits, setPerkCredits] = useState(0);
  const [reportType, setReportType] = useState<"bug" | "upgrade">("bug");
  const [reportTitle, setReportTitle] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  const [orderError, setOrderError] = useState<string | null>(null);
  const [collabError, setCollabError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const requireAuth = () => {
    if (!userEmail && !userId) {
      router.push("/login?mode=login");
      return false;
    }
    return true;
  };

  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<"settings" | "account" | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const [cartItems, setCartItems] = useState<Creation[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);

  const [themeKey, setThemeKey] = useState<ThemeKey>(() => {
    if (typeof window === "undefined") return "pink";
    try {
      const saved =
        localStorage.getItem("fanqart_theme") || localStorage.getItem("kstudio_theme");
      return normalizeThemeKey(saved);
    } catch {
      return "pink";
    }
  });
  const theme = THEMES[themeKey];

  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [filterSearch, setFilterSearch] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedBpms, setSelectedBpms] = useState<string[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [playCounts, setPlayCounts] = useState<Record<number, number>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Creation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [playMode, setPlayMode] = useState<PlayMode>("order");

  // Custom Visualiser Player state
  const visualiserVideoRef = useRef<HTMLVideoElement | null>(null);
  const visualiserStageRef = useRef<HTMLDivElement | null>(null);
  const [watchVideoItem, setWatchVideoItem] = useState<Creation | null>(null);
  const [visPlaying, setVisPlaying] = useState(true);
  const [visMuted, setVisMuted] = useState(false);
  const [visVolume, setVisVolume] = useState(0.9);
  const [visLoop, setVisLoop] = useState(true);
  const [visRate, setVisRate] = useState(1);
  const [visTime, setVisTime] = useState(0);
  const [visDuration, setVisDuration] = useState(0);

  const [activeItem, setActiveItem] = useState<Creation | null>(null);
  const [selectedTier, setSelectedTier] = useState<"wav" | "stems" | "exclusive">("exclusive");
  const [checkoutStep, setCheckoutStep] = useState<"license" | "payment">("license");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qr");
  const [bidAmount, setBidAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [buyerEmailInput, setBuyerEmailInput] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [collabItem, setCollabItem] = useState<Creation | null>(null);
  const [collabMode, setCollabMode] = useState<"collab" | "pitch">("collab");
  const [collabName, setCollabName] = useState("");
  const [collabEmail, setCollabEmail] = useState("");
  const [collabMessage, setCollabMessage] = useState("");
  const [submittingCollab, setSubmittingCollab] = useState(false);
  const [pitchFileName, setPitchFileName] = useState<string | null>(null);
  const [pitchFileUrl, setPitchFileUrl] = useState<string | null>(null);
  const [pitchFileProgress, setPitchFileProgress] = useState(0);
  const [pitchFileUploading, setPitchFileUploading] = useState(false);

  const [readItem, setReadItem] = useState<Creation | null>(null);
  const [viewImageItem, setViewImageItem] = useState<Creation | null>(null);

  const [editItem, setEditItem] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editRights, setEditRights] = useState("Exclusive");
  const [editBpm, setEditBpm] = useState("");
  const [editKeyScale, setEditKeyScale] = useState("");
  const [editMood, setEditMood] = useState("");
  const [editLyrics, setEditLyrics] = useState("");
  const [editThumbUrl, setEditThumbUrl] = useState<string | null>(null);
  const [editThumbName, setEditThumbName] = useState<string | null>(null);
  const [editThumbProgress, setEditThumbProgress] = useState(0);
  const [editThumbUploading, setEditThumbUploading] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCat = params.get("cat");
      const urlCol = params.get("collection") as CollectionTitle | null;
      const savedCat = sessionStorage.getItem("fanqart_cat");
      const savedCol = sessionStorage.getItem("fanqart_col");

      if (urlCat) setSelectedCategory(urlCat);
      else if (savedCat) setSelectedCategory(savedCat);

      if (urlCol && ALL_COLLECTIONS.some((c) => c.title === urlCol)) {
        setDiscoveryView({ title: urlCol, style: "Curated Mix" });
      } else if (savedCol) {
        setDiscoveryView(JSON.parse(savedCol));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem("fanqart_cat", selectedCategory);
      if (discoveryView) {
        sessionStorage.setItem("fanqart_col", JSON.stringify(discoveryView));
      } else {
        sessionStorage.removeItem("fanqart_col");
      }
    } catch {
      // ignore
    }
  }, [selectedCategory, discoveryView]);

  useEffect(() => {
    try {
      document.documentElement.dataset.theme = themeKey;
      localStorage.setItem("fanqart_theme", themeKey);
      localStorage.setItem("kstudio_theme", themeKey);
    } catch {
      // ignore
    }
  }, [themeKey]);

  const hasOpenOverlay = Boolean(
    showHelpModal ||
      showPlansModal ||
      showDmDrawer ||
      showPerksModal ||
      showCartModal ||
      accountModalTab ||
      activeItem ||
      collabItem ||
      readItem ||
      viewImageItem ||
      watchVideoItem ||
      editItem
  );

  useEffect(() => {
    if (!hasOpenOverlay) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [hasOpenOverlay]);

  // Close floating 3-dots popup on scroll so it never detaches from its card
  useEffect(() => {
    if (!menuState) return;
    const closeMenu = () => setMenuState(null);
    window.addEventListener("scroll", closeMenu, true);
    return () => window.removeEventListener("scroll", closeMenu, true);
  }, [menuState]);

  const showNotice = (msg: string) => {
    setInlineNotice(msg);
    setTimeout(() => setInlineNotice(null), 3000);
  };

  const pushNotification = (text: string) => {
    setNotifications((prev) => {
      const next = [{ id: `${Date.now()}`, text, read: false }, ...prev].slice(0, 20);
      try {
        localStorage.setItem("kstudio_notifs", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const fetchOrders = async (uid: string | null, email: string | null) => {
    if (!uid && !email) return;
    let query = supabase
      .from("orders")
      .select("id, creation_id, buyer_email, amount, type, status, created_at")
      .order("created_at", { ascending: false })
      .limit(25);
    query = uid ? query.eq("user_id", uid) : query.eq("buyer_email", email!);
    const { data } = await query;
    if (data) setOrders(data as OrderRow[]);
  };

  const syncUserProfile = async (
    uid: string | null,
    email: string | null,
    meta?: Record<string, unknown>,
    provider?: string
  ) => {
    const fallbackName =
      (typeof meta?.full_name === "string" && meta.full_name) ||
      (typeof meta?.name === "string" && meta.name) ||
      (email ? email.split("@")[0] : "");
    const fallbackAvatar =
      (typeof meta?.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta?.picture === "string" && meta.picture) ||
      null;

    let nextProfile: ProfileMeta = {
      displayName: fallbackName,
      avatarUrl: fallbackAvatar,
      bio: "",
      provider: provider || "email",
    };

    if (uid) {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, avatar_url, bio")
        .eq("id", uid)
        .maybeSingle();
      if (data) {
        nextProfile = {
          displayName: data.display_name || fallbackName,
          avatarUrl: data.avatar_url || fallbackAvatar,
          bio: data.bio || "",
          provider: provider || "email",
        };
      } else if (email) {
        await supabase.from("profiles").upsert(
          { id: uid, email, display_name: fallbackName, avatar_url: fallbackAvatar },
          { onConflict: "id" }
        );
      }
    }

    setProfile(nextProfile);
    setEditDisplayName(nextProfile.displayName);
    setEditAvatarUrl(nextProfile.avatarUrl || "");
    setEditBio(nextProfile.bio);
    if (nextProfile.displayName) setCollabName(nextProfile.displayName);
  };

  useEffect(() => {
    const handleOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest("[data-dismiss-root]")) {
        setShowNotifModal(false);
        setShowProfileMenu(false);
        setOpenFilter(null);
        setMenuState(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, []);

  useEffect(() => {
    const fetchCreations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("creations")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) setCreations(data);
      setLoading(false);
    };

    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      const uid = user?.id || null;
      const email = user?.email || null;
      setUserId(uid);
      setUserEmail(email);
      if (email) {
        setBuyerEmailInput(email);
        setCollabEmail(email);
      }
      await syncUserProfile(
        uid,
        email,
        user?.user_metadata as Record<string, unknown> | undefined,
        user?.app_metadata?.provider as string | undefined
      );
      await fetchOrders(uid, email);
    };

    try {
      const savedLikes = localStorage.getItem("kstudio_likes");
      if (savedLikes) setLikedIds(JSON.parse(savedLikes));

      const savedPlays = localStorage.getItem("kstudio_plays");
      if (savedPlays) setPlayCounts(JSON.parse(savedPlays));

      const savedCart = localStorage.getItem("kstudio_cart");
      if (savedCart) setCartItems(JSON.parse(savedCart));

      const savedCols = localStorage.getItem("kstudio_saved_collections");
      if (savedCols) setSavedCollections(JSON.parse(savedCols));

      const savedPlan = localStorage.getItem("kstudio_plan");
      if (savedPlan) setActivePlanId(savedPlan);

      const savedCredits = localStorage.getItem("kstudio_perk_credits");
      if (savedCredits) setPerkCredits(Number(savedCredits) || 0);

      const savedBlocked = localStorage.getItem("kstudio_blocked_users");
      if (savedBlocked) setBlockedUsers(JSON.parse(savedBlocked));

      const savedDms = localStorage.getItem("kstudio_dms");
      if (savedDms) setDmMessages(JSON.parse(savedDms));

      const savedNotifs = localStorage.getItem("kstudio_notifs");
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        if (Array.isArray(parsed)) setNotifications(parsed);
      }
    } catch {
      // ignore
    }

    fetchCreations();
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      const uid = user?.id || null;
      const email = user?.email || null;
      setUserId(uid);
      setUserEmail(email);
      if (email) {
        setBuyerEmailInput(email);
        setCollabEmail(email);
      }
      syncUserProfile(
        uid,
        email,
        user?.user_metadata as Record<string, unknown> | undefined,
        user?.app_metadata?.provider as string | undefined
      );
      fetchOrders(uid, email);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const cycleTheme = () => {
    const idx = THEME_CYCLE.indexOf(themeKey);
    const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    setThemeKey(next);
    try {
      document.documentElement.dataset.theme = next;
      localStorage.setItem("fanqart_theme", next);
      localStorage.setItem("kstudio_theme", next);
    } catch {
      // ignore
    }
    showNotice(`Theme: ${THEMES[next].name}`);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setSavingProfile(true);
    const cleanedName = editDisplayName.trim();
    const cleanedAvatar = editAvatarUrl.trim() || null;
    const cleanedBio = editBio.trim();

    await supabase.auth.updateUser({
      data: { full_name: cleanedName, avatar_url: cleanedAvatar },
    });

    if (userId) {
      await supabase.from("profiles").upsert(
        { id: userId, email: userEmail, display_name: cleanedName, avatar_url: cleanedAvatar, bio: cleanedBio },
        { onConflict: "id" }
      );
    }

    setProfile((prev) => ({ ...prev, displayName: cleanedName, avatarUrl: cleanedAvatar, bio: cleanedBio }));
    setSavingProfile(false);
    showNotice("Account profile updated.");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setPasswordStatus(null);
    if (newPassword.length < 6) {
      setPasswordStatus("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus("Passwords do not match.");
      return;
    }
    setUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setUpdatingPassword(false);
    if (error) {
      setPasswordStatus(error.message);
    } else {
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus("Password updated successfully.");
    }
  };

  const handleSelectPlan = (planId: string, name: string) => {
    if (!requireAuth()) return;
    setActivePlanId(planId);
    localStorage.setItem("kstudio_plan", planId);
    setShowPlansModal(false);
    showNotice(`Switched to ${name} plan.`);
    pushNotification(`Subscription updated to ${name}.`);
  };

  const handleSendDm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setDmNotice(null);
    const recipient = dmRecipient.trim().toLowerCase();
    const body = dmDraft.trim();
    if (!recipient || !body) return;

    if (blockedUsers.includes(recipient)) {
      setDmNotice("This user is blocked. Unblock first to message.");
      return;
    }

    const now = Date.now();
    const recent = dmTimestamps.filter((t) => now - t < 60_000);
    if (recent.length >= 5) {
      setDmNotice("Rate limit reached: wait a moment before sending more DMs.");
      return;
    }

    const msg: DmMessage = {
      id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
      sender: userEmail || "me",
      recipient,
      body,
      createdAt: new Date().toISOString(),
    };
    const next = [...dmMessages, msg];
    setDmMessages(next);
    setDmTimestamps([...recent, now]);
    setDmDraft("");
    localStorage.setItem("kstudio_dms", JSON.stringify(next));

    await supabase.from("messages").insert([
      { sender_id: userId, sender_email: userEmail, recipient_handle: recipient, body },
    ]);
  };

  const handleBlockRecipient = () => {
    const target = dmRecipient.trim().toLowerCase();
    if (!target) return;
    const next = blockedUsers.includes(target) ? blockedUsers.filter((u) => u !== target) : [...blockedUsers, target];
    setBlockedUsers(next);
    localStorage.setItem("kstudio_blocked_users", JSON.stringify(next));
    setDmNotice(blockedUsers.includes(target) ? `Unblocked ${target}` : `Blocked ${target}`);
  };

  const handleReportRecipient = async () => {
    const target = dmRecipient.trim().toLowerCase();
    if (!target || !requireAuth()) return;
    await supabase.from("content_reports").insert([
      { reporter_id: userId, target_handle: target, reason: "DM safety review" },
    ]);
    setDmNotice(`Reported ${target} for safety review.`);
  };

  const handleBugPerkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    setSubmittingReport(true);
    await supabase.from("bug_reports").insert([
      {
        user_id: userId,
        user_email: userEmail,
        report_type: reportType,
        title: reportTitle.trim(),
        details: reportDetails.trim(),
      },
    ]);
    setSubmittingReport(false);
    const nextCredits = perkCredits + 25;
    setPerkCredits(nextCredits);
    localStorage.setItem("kstudio_perk_credits", String(nextCredits));
    setReportTitle("");
    setReportDetails("");
    showNotice("Submitted! +25 Perk Credits added.");
    pushNotification("Earned +25 Perk Credits for your feedback.");
  };

  const cyclePlayMode = () => {
    const order: PlayMode[] = ["order", "repeat", "shuffle"];
    setPlayMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  };

  const toggleFilterOption = (
    value: string,
    selected: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);
  };

  const clearAllFilters = () => {
    setSelectedGenres([]);
    setSelectedPrices([]);
    setSelectedMoods([]);
    setSelectedBpms([]);
    setSelectedKeys([]);
    setDiscoveryView(null);
    setSearchQuery("");
  };

  const activeFilterCount =
    selectedGenres.length +
    selectedPrices.length +
    selectedMoods.length +
    selectedBpms.length +
    selectedKeys.length;

  const moodOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...DEFAULT_MOODS,
          ...(creations.map((c) => c.mood).filter(Boolean) as string[]),
        ])
      ),
    [creations]
  );

  const keyOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...ALL_KEYS,
          ...(creations.map((c) => c.key_scale).filter(Boolean) as string[]),
        ])
      ),
    [creations]
  );

  const addToCart = (item: Creation) => {
    if (!requireAuth()) return;
    setCartItems((prev) => {
      if (prev.some((c) => c.id === item.id)) {
        showNotice(`"${item.title}" is already in your cart.`);
        return prev;
      }
      const updated = [...prev, item];
      localStorage.setItem("kstudio_cart", JSON.stringify(updated));
      showNotice(`"${item.title}" added to cart.`);
      return updated;
    });
  };

  const removeFromCart = (id: number) => {
    setCartItems((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      localStorage.setItem("kstudio_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const toggleLike = (item: Creation) => {
    if (!requireAuth()) return;
    setLikedIds((prev) => {
      const exists = prev.includes(item.id);
      const updated = exists ? prev.filter((id) => id !== item.id) : [...prev, item.id];
      localStorage.setItem("kstudio_likes", JSON.stringify(updated));
      return updated;
    });
  };

  const playTrack = (item: Creation) => {
    if (!item.file_url) {
      showNotice("No audio file is available for this item.");
      return;
    }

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
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.play().catch(() => {});
      }
    }, 50);
  };

  const openVisualiserPlayer = (item: Creation) => {
    if (currentTrack && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
    setWatchVideoItem(item);
    setVisPlaying(true);
    setVisTime(0);
    setVisDuration(0);
    setVisRate(1);
    setPlayCounts((prev) => {
      const next = { ...prev, [item.id]: (prev[item.id] || 0) + 1 };
      localStorage.setItem("kstudio_plays", JSON.stringify(next));
      return next;
    });
  };

  const openItemPreview = (item: Creation) => {
    if (item.category === "Lyrics" || item.category === "Poetry") {
      setReadItem(item);
      return;
    }
    if (item.category === "Cover Art") {
      setViewImageItem(item);
      return;
    }
    if (item.category === "Visualiser") {
      openVisualiserPlayer(item);
      return;
    }
    playTrack(item);
  };

  const playableTracks = useMemo(
    () =>
      creations.filter(
        (c) =>
          (c.category === "Beat" || c.category === "Composition" || c.category === "Sample Pack") &&
          c.file_url
      ),
    [creations]
  );

  const playNext = () => {
    if (playableTracks.length === 0) return;
    if (playMode === "shuffle") {
      const randomTrack = playableTracks[Math.floor(Math.random() * playableTracks.length)];
      playTrack(randomTrack);
      return;
    }
    const idx = playableTracks.findIndex((t) => t.id === currentTrack?.id);
    playTrack(playableTracks[(idx + 1) % playableTracks.length]);
  };

  const playPrev = () => {
    if (playableTracks.length === 0) return;
    const idx = playableTracks.findIndex((t) => t.id === currentTrack?.id);
    playTrack(playableTracks[(idx - 1 + playableTracks.length) % playableTracks.length]);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) audioRef.current.volume = val;
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) audioRef.current.volume = next ? 0 : volume;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail(null);
    setOrders([]);
    setBuyerEmailInput("");
    setCollabEmail("");
    setShowNotifModal(false);
    setShowProfileMenu(false);
    showNotice("Logged out.");
  };

  const openEditModal = (item: Creation) => {
    if (!requireAuth()) return;
    setEditError(null);
    setEditItem(item);
    setEditTitle(item.title);
    setEditPrice(String(item.price));
    setEditRights(item.rights);
    setEditBpm(item.bpm ? String(item.bpm) : "");
    setEditKeyScale(item.key_scale || "");
    setEditMood(item.mood || "");
    setEditLyrics(item.lyrics_text || "");
    setEditThumbUrl(item.thumbnail_url || null);
    setEditThumbName(null);
    setEditThumbProgress(0);
    setEditThumbUploading(false);
  };

  const handleEditThumbChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditError(null);

    const isSquare = await new Promise<boolean>((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        const square = img.naturalWidth === img.naturalHeight;
        URL.revokeObjectURL(objectUrl);
        resolve(square);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(false);
      };
      img.src = objectUrl;
    });

    if (!isSquare) {
      setEditError("Cover Art / Thumbnail must be in a 1:1 square ratio (e.g., 1080×1080).");
      e.target.value = "";
      return;
    }

    setEditThumbName(file.name);
    setEditThumbProgress(0);
    setEditThumbUploading(true);

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseKey) throw new Error("Supabase env variables missing.");

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token || supabaseKey;

      const ext = file.name.split(".").pop();
      const uniqueName = `thumb-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
      const endpoint = `${supabaseUrl}/storage/v1/object/creations-files/${uniqueName}`;

      const url = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", endpoint, true);
        xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
        xhr.setRequestHeader("apikey", supabaseKey);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
        xhr.setRequestHeader("x-upsert", "true");

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setEditThumbProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setEditThumbProgress(100);
            const { data: publicData } = supabase.storage
              .from("creations-files")
              .getPublicUrl(uniqueName);
            resolve(publicData.publicUrl);
          } else {
            reject(new Error(`Upload failed (${xhr.status})`));
          }
        };

        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.send(file);
      });

      setEditThumbUrl(url);
    } catch (err: unknown) {
      setEditError("Cover Art upload error: " + (err instanceof Error ? err.message : "Unknown error"));
      setEditThumbName(null);
      setEditThumbProgress(0);
    } finally {
      setEditThumbUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem || editThumbUploading) return;
    setEditError(null);
    setSavingEdit(true);

    const isAudioMeta =
      editItem.category === "Beat" ||
      editItem.category === "Composition" ||
      editItem.category === "Sample Pack";
    const isTextCat = editItem.category === "Lyrics" || editItem.category === "Poetry";
    const isCoverArt = editItem.category === "Cover Art";

    const updatedData = {
      title: editTitle.trim(),
      price: Number(editPrice) || 0,
      rights: editRights,
      bpm: isAudioMeta && editBpm ? Number(editBpm) : null,
      key_scale: isAudioMeta ? editKeyScale.trim() || null : null,
      mood: isAudioMeta ? editMood.trim() || null : null,
      lyrics_text: isTextCat ? editLyrics.trim() || null : null,
      thumbnail_url: isCoverArt ? null : editThumbUrl,
    };

    const { error } = await supabase
      .from("creations")
      .update(updatedData)
      .eq("id", editItem.id);

    setSavingEdit(false);
    if (error) {
      setEditError("Update error: " + error.message);
    } else {
      setCreations((prev) =>
        prev.map((c) => (c.id === editItem.id ? { ...c, ...updatedData } : c))
      );
      setEditItem(null);
      showNotice("Upload updated.");
    }
  };

  const handleDeleteCreation = async (id: number, title: string) => {
    const confirmDelete = confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmDelete) return;
    setEditError(null);

    const { error } = await supabase.from("creations").delete().eq("id", id);
    if (error) {
      setEditError("Delete error: " + error.message);
    } else {
      setCreations((prev) => prev.filter((c) => c.id !== id));
      setEditItem(null);
      showNotice(`"${title}" deleted.`);
    }
  };

  const applyBaseFilters = (list: Creation[]) =>
    list.filter((item) => {
      if (selectedCategory === "Favorites" && !likedIds.includes(item.id)) return false;
      if (selectedCategory === "Royalty-Free" && !isRoyaltyFreeItem(item)) return false;
      if (
        selectedCategory !== "All" &&
        selectedCategory !== "Favorites" &&
        selectedCategory !== "Royalty-Free" &&
        item.category !== selectedCategory
      )
        return false;

      const q = searchQuery.toLowerCase();
      const artistName = getArtistDisplayName(item).toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        artistName.includes(q) ||
        (item.mood && item.mood.toLowerCase().includes(q)) ||
        (item.key_scale && item.key_scale.toLowerCase().includes(q)) ||
        (item.bpm && String(item.bpm).includes(q));

      const matchesGenre =
        selectedGenres.length === 0 ||
        selectedGenres.some(
          (g) =>
            item.title.toLowerCase().includes(g.toLowerCase()) ||
            item.category.toLowerCase().includes(g.toLowerCase()) ||
            (item.mood && item.mood.toLowerCase().includes(g.toLowerCase()))
        );

      const matchesMood =
        selectedMoods.length === 0 ||
        (item.mood && selectedMoods.some((m) => item.mood!.toLowerCase().includes(m.toLowerCase())));

      const matchesKey =
        selectedKeys.length === 0 || (item.key_scale && selectedKeys.includes(item.key_scale));

      const matchesBpm =
        selectedBpms.length === 0 ||
        (item.bpm &&
          selectedBpms.some((range) => {
            if (range === "Under 60") return item.bpm! < 60;
            if (range === "60 - 90") return item.bpm! >= 60 && item.bpm! <= 90;
            if (range === "91 - 110") return item.bpm! >= 91 && item.bpm! <= 110;
            if (range === "111 - 130") return item.bpm! >= 111 && item.bpm! <= 130;
            if (range === "131 - 150") return item.bpm! >= 131 && item.bpm! <= 150;
            if (range === "151 - 170") return item.bpm! >= 151 && item.bpm! <= 170;
            if (range === "171+") return item.bpm! >= 171;
            return true;
          }));

      const matchesPrice =
        selectedPrices.length === 0 ||
        selectedPrices.some((range) => {
          if (range === "Free / Royalty-Free") return isRoyaltyFreeItem(item);
          if (range === "Under ₹1,000") return item.price < 1000;
          if (range === "₹1,000 - ₹3,000") return item.price >= 1000 && item.price <= 3000;
          if (range === "₹3,000 - ₹5,000") return item.price > 3000 && item.price <= 5000;
          if (range === "₹5,000+") return item.price > 5000;
          return true;
        });

      return matchesSearch && matchesGenre && matchesMood && matchesKey && matchesBpm && matchesPrice;
    });

  const filteredCreations = useMemo(
    () => applyBaseFilters(creations),
    [
      creations,
      selectedCategory,
      likedIds,
      searchQuery,
      selectedGenres,
      selectedMoods,
      selectedKeys,
      selectedBpms,
      selectedPrices,
    ]
  );

  const topPicksItems = useMemo(
    () => [...creations].sort((a, b) => Number(b.price) - Number(a.price)),
    [creations]
  );

  const trendingItems = useMemo(
    () => [...creations].sort((a, b) => (playCounts[b.id] || 0) - (playCounts[a.id] || 0)),
    [creations, playCounts]
  );

  const top10WeeklyItems = useMemo(() => trendingItems.slice(0, 10), [trendingItems]);
  const royaltyFreeItems = useMemo(() => creations.filter(isRoyaltyFreeItem), [creations]);

  const trendingArtists = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; count: number; score: number; avatar: string | null }>();
    for (const item of creations) {
      const name = getArtistDisplayName(item);
      const slug = getArtistSlug(item);
      const existing = map.get(slug) || { name, slug, count: 0, score: 0, avatar: item.thumbnail_url || null };
      existing.count += 1;
      existing.score += (playCounts[item.id] || 1) + (likedIds.includes(item.id) ? 3 : 0);
      if (!existing.avatar && item.thumbnail_url) existing.avatar = item.thumbnail_url;
      map.set(slug, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.score - a.score).slice(0, 8);
  }, [creations, playCounts, likedIds]);

  const recommendedItems = useMemo(() => {
    const liked = creations.filter((c) => likedIds.includes(c.id));
    const others = creations.filter((c) => !likedIds.includes(c.id));
    return [...liked, ...others];
  }, [creations, likedIds]);

  const newItems = useMemo(
    () =>
      [...creations].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [creations]
  );

  const collectionItems = useMemo(() => {
    if (!discoveryView) return [];
    let base =
      discoveryView.title === "Top Picks"
        ? [...topPicksItems]
        : discoveryView.title === "Trending"
        ? [...trendingItems]
        : discoveryView.title === "Top 10 of the Week"
        ? [...top10WeeklyItems]
        : discoveryView.title === "Royalty-Free"
        ? [...royaltyFreeItems]
        : discoveryView.title === "New"
        ? [...newItems]
        : [...recommendedItems];

    base = applyBaseFilters(base);

    if (discoveryView.style !== "Curated Mix") {
      base = base.filter((it) => it.category === discoveryView.style);
    }

    return base;
  }, [
    discoveryView,
    topPicksItems,
    trendingItems,
    top10WeeklyItems,
    royaltyFreeItems,
    newItems,
    recommendedItems,
    selectedCategory,
    likedIds,
    searchQuery,
    selectedGenres,
    selectedMoods,
    selectedKeys,
    selectedBpms,
    selectedPrices,
  ]);

  const rotatedMorePlaylists = useMemo(() => {
    if (!discoveryView) return [];
    const idx = ALL_COLLECTIONS.findIndex((c) => c.title === discoveryView.title);
    return idx === -1 ? ALL_COLLECTIONS : [...ALL_COLLECTIONS.slice(idx + 1), ...ALL_COLLECTIONS.slice(0, idx)];
  }, [discoveryView]);

  const showCarouselMode =
    !discoveryView && selectedCategory === "All" && !searchQuery.trim() && activeFilterCount === 0;

  const toggleSaveCollection = (title: string) => {
    if (!requireAuth()) return;
    setSavedCollections((prev) => {
      const next = prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title];
      localStorage.setItem("kstudio_saved_collections", JSON.stringify(next));
      showNotice(prev.includes(title) ? `Removed "${title}"` : `Saved "${title}"`);
      return next;
    });
  };

  const shareCollection = async (title: string) => {
    const url = `${window.location.origin}/?collection=${encodeURIComponent(title)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} • Fanqart`, url });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard.writeText(url);
    showNotice("Collection link copied.");
  };

  const uploadPitchFile = (file: File): Promise<string> => {
    return new Promise(async (resolve, reject) => {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        reject(new Error("Supabase environment variables are missing."));
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token || supabaseKey;

      const ext = file.name.split(".").pop();
      const uniqueName = `pitch-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
      const uploadEndpoint = `${supabaseUrl}/storage/v1/object/creations-files/${uniqueName}`;

      const xhr = new XMLHttpRequest();
      xhr.open("POST", uploadEndpoint, true);
      xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
      xhr.setRequestHeader("apikey", supabaseKey);
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      xhr.setRequestHeader("x-upsert", "true");

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setPitchFileProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setPitchFileProgress(100);
          const { data: publicData } = supabase.storage
            .from("creations-files")
            .getPublicUrl(uniqueName);
          resolve(publicData.publicUrl);
        } else {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error("Network error during upload."));
      xhr.send(file);
    });
  };

  const handlePitchFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setCollabError(null);
    setPitchFileName(selected.name);
    setPitchFileUrl(null);
    setPitchFileProgress(0);
    setPitchFileUploading(true);
    try {
      const url = await uploadPitchFile(selected);
      setPitchFileUrl(url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error";
      setCollabError("Pitch file upload error: " + msg);
      setPitchFileName(null);
      setPitchFileProgress(0);
    } finally {
      setPitchFileUploading(false);
    }
  };

  const getLicenseTiers = (item: Creation): LicenseTier[] => {
    const base = Math.max(Number(item.price) || 499, 100);
    const wavPrice = Math.min(499, base);
    const stemsPrice = Math.max(Math.round(base * 1.25), wavPrice + 500);
    const exclusivePrice = Math.max(base, 4999);

    return [
      {
        id: "wav",
        name: "WAV",
        price: wavPrice,
        originalPrice: wavPrice * 2,
        subtitle: "WAV",
        desc: "Studio Quality - WAV",
        fileFormat: "Studio Quality WAV",
        usageRights: "Distribute up to 50K streams & non-profit live shows.",
        masterRecordings: "1 Recording",
      },
      {
        id: "stems",
        name: "WAV + Stems",
        badge: "Most popular",
        price: stemsPrice,
        originalPrice: stemsPrice * 2,
        subtitle: "WAV + Stems",
        desc: "Full mixing control",
        fileFormat: "WAV + Tracked-out Stems",
        usageRights: "Distribute up to 500K streams & music videos.",
        masterRecordings: "1 Commercial Release",
      },
      {
        id: "exclusive",
        name: "Exclusive",
        price: exclusivePrice,
        originalPrice: exclusivePrice * 2,
        subtitle: "WAV + Stems",
        desc: "Full ownership",
        fileFormat: "WAV + Stems Files",
        usageRights:
          "You can distribute unlimited copies, stream without limits, broadcast on radio, and perform at for-profit live shows.",
        masterRecordings: "Unlimited",
      },
    ];
  };

  const openOrderModal = (item: Creation) => {
    if (!requireAuth()) return;
    setOrderError(null);
    setActiveItem(item);
    setSelectedTier("exclusive");
    setCheckoutStep("license");
    setPaymentMethod("qr");
    setBidAmount(String(item.price));
    setUpiId("");
    setBuyerEmailInput(userEmail || "");
  };

  const savePaidOrder = async (item: Creation, amount: number, type = "buy") => {
    const { error } = await supabase.from("orders").insert([
      {
        user_id: userId,
        creation_id: item.id,
        buyer_email: buyerEmailInput || userEmail,
        amount,
        type,
        upi_id: "Razorpay",
        status: "paid",
      },
    ]);
    if (error) throw error;
    await fetchOrders(userId, userEmail);
  };

  const openCollabModal = (item: Creation, mode: "collab" | "pitch" = "collab") => {
    if (!requireAuth()) return;
    setCollabError(null);
    setCollabItem(item);
    setCollabMode(mode);
    setCollabEmail(userEmail || "");
    setCollabMessage("");
    setPitchFileName(null);
    setPitchFileUrl(null);
    setPitchFileProgress(0);
    setPitchFileUploading(false);
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    setOrderError(null);
    const tiers = getLicenseTiers(activeItem);
    const chosen = tiers.find((t) => t.id === selectedTier) || tiers[2];
    setSubmittingOrder(true);
    const isBidding = activeItem.rights === "Bidding";

    const methodTag =
      paymentMethod === "qr"
        ? "QR Code Payment"
        : paymentMethod === "card"
        ? "Card Payment"
        : paymentMethod === "netbanking"
        ? "Net Banking"
        : upiId;

    const { error } = await supabase.from("orders").insert([
      {
        user_id: userId,
        creation_id: activeItem.id,
        buyer_email: buyerEmailInput,
        amount: isBidding ? Number(bidAmount) : Number(chosen.price),
        type: isBidding ? "bid" : `buy_${chosen.id}`,
        upi_id: isBidding ? null : methodTag,
        status: "pending",
      },
    ]);

    setSubmittingOrder(false);
    if (error) {
      setOrderError("Order error: " + error.message);
    } else {
      await fetchOrders(userId, userEmail);
      showNotice(
        isBidding
          ? `Bid placed on "${activeItem.title}".`
          : `Order request sent for "${activeItem.title}".`
      );
      setActiveItem(null);
    }
  };

  const handleCollabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collabItem || pitchFileUploading) return;
    setCollabError(null);
    setSubmittingCollab(true);

    const payloadDetails =
      collabMode === "pitch" && pitchFileUrl
        ? `${collabName} | ${collabMessage} | File: ${pitchFileUrl}`
        : `${collabName} | ${collabMessage}`;

    const { error } = await supabase.from("orders").insert([
      {
        user_id: userId,
        creation_id: collabItem.id,
        buyer_email: collabEmail,
        amount: 0,
        type: collabMode === "collab" ? "collab_request" : "pitch_request",
        upi_id: payloadDetails,
        status: "pending",
      },
    ]);

    setSubmittingCollab(false);
    if (error) {
      setCollabError("Request error: " + error.message);
    } else {
      showNotice("Collaboration request sent.");
      setCollabItem(null);
    }
  };

  const handleShare = async (item: Creation) => {
    const shareUrl = `${window.location.origin}/item/${item.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: `Check out "${item.title}" (${item.category}) on Fanqart!`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryIcon = (category: string) => {
    if (category === "Beat" || category === "Composition")
      return <Music className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Sample Pack") return <Layers className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Lyrics" || category === "Poetry")
      return <Feather className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Visualiser") return <Video className={`h-8 w-8 ${theme.accentText}`} />;
    return <ImageIcon className={`h-8 w-8 ${theme.accentText}`} />;
  };

  const toggleMenuAtButton = (
    e: React.MouseEvent<HTMLButtonElement>,
    rowKey: string,
    item: Creation,
    artistName: string
  ) => {
    if (menuState?.key === rowKey) {
      setMenuState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 148;
    const menuHeight = 112;
    const pad = 12;
    const left = Math.min(
      Math.max(pad, rect.right - menuWidth),
      window.innerWidth - menuWidth - pad
    );
    const fitsBelow = rect.bottom + 8 + menuHeight < window.innerHeight - pad;
    const top = fitsBelow
      ? rect.bottom + 8
      : Math.max(pad, rect.top - menuHeight - 8);

    setMenuState({ key: rowKey, item, artistName, top, left });
  };

  const renderItemCard = (item: Creation, sectionKey = "grid") => {
    const rowKey = `${sectionKey}-${item.id}`;
    const isTextCategory = item.category === "Lyrics" || item.category === "Poetry";
    const isLiked = likedIds.includes(item.id);
    const isThisPlaying = currentTrack?.id === item.id && isPlaying;
    const isOwner = Boolean(
      (userId && item.user_id && item.user_id === userId) ||
        (userEmail && item.user_email && item.user_email === userEmail)
    );
    const isMenuOpen = menuState?.key === rowKey;
    const artistName = getArtistDisplayName(item);
    const artistSlug = getArtistSlug(item);
    const royaltyFree = isRoyaltyFreeItem(item);

    return (
      <div
        key={rowKey}
        className={`relative flex h-full flex-col justify-between rounded-xl border p-1.5 sm:p-2.5 transition ${theme.cardBg} ${theme.cardBorder}`}
      >
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-0.5 sm:mb-2 sm:gap-1">
            <span className={`truncate rounded-full border border-current/20 px-1.5 py-0.5 text-[8px] font-semibold sm:px-2 sm:text-[10px] ${theme.accentText}`}>
              {item.category}
            </span>
            <div className="flex items-center gap-1 sm:gap-1.5">
              {isOwner && (
                <button
                  onClick={() => openEditModal(item)}
                  title="Edit Upload"
                  className={`${theme.subtleText} transition hover:opacity-80`}
                >
                  <Pencil className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </button>
              )}
              <button
                onClick={() => toggleLike(item)}
                title={isLiked ? "Remove from Favorites" : "Add to Favorites"}
                className="transition hover:scale-110"
              >
                <Heart
                  className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                    isLiked
                      ? "fill-rose-500 text-rose-500"
                      : `${theme.subtleText} hover:text-rose-400`
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="relative mb-1.5 overflow-hidden rounded-md bg-black/30 sm:mb-2 sm:rounded-lg">
            <Link href={`/item/${item.id}`} className="block">
              {item.file_url && item.category === "Cover Art" ? (
                <img src={item.file_url} alt={item.title} className="aspect-square w-full object-cover" />
              ) : item.file_url && item.category === "Visualiser" ? (
                item.thumbnail_url ? (
                  <img src={item.thumbnail_url} alt={item.title} className="aspect-square w-full object-cover" />
                ) : (
                  <video
                    src={item.file_url}
                    muted
                    preload="metadata"
                    className="pointer-events-none aspect-square w-full object-cover"
                  />
                )
              ) : item.thumbnail_url ? (
                <img src={item.thumbnail_url} alt={item.title} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-black/20 to-black/5">
                  {getCategoryIcon(item.category)}
                </div>
              )}
            </Link>

            <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2">
              {isTextCategory ? (
                <button
                  onClick={() => setReadItem(item)}
                  title="Read"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              ) : item.category === "Cover Art" ? (
                <button
                  onClick={() => setViewImageItem(item)}
                  title="View"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              ) : item.category === "Visualiser" ? (
                <button
                  onClick={() => openVisualiserPlayer(item)}
                  title="Play Visualiser"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <Play className="h-3.5 w-3.5 fill-white pl-0.5 sm:h-4 sm:w-4" />
                </button>
              ) : (
                <button
                  onClick={() => playTrack(item)}
                  title={isThisPlaying ? "Pause" : "Play"}
                  className={`flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-sm transition hover:scale-110 sm:h-9 sm:w-9 ${
                    isThisPlaying
                      ? theme.accentBg
                      : "bg-black/70 text-white hover:bg-black/90"
                  }`}
                >
                  {isThisPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current pl-0.5 sm:h-4 sm:w-4" />
                  )}
                </button>
              )}
            </div>

            {item.bpm &&
              (item.category === "Beat" ||
                item.category === "Composition" ||
                item.category === "Sample Pack") && (
                <span className="absolute bottom-1 right-1 inline rounded-full bg-black/75 px-1.5 py-0.5 text-[8px] font-medium text-white backdrop-blur-sm sm:bottom-2 sm:right-2 sm:px-2 sm:text-[10px]">
                  {item.bpm} BPM
                </span>
              )}
          </div>

          <div className="flex items-center justify-between gap-1">
            <Link href={`/item/${item.id}`} className="min-w-0 flex-1 hover:underline">
              <h2 className="truncate text-[10px] font-bold leading-tight sm:text-sm">
                {item.title}
              </h2>
            </Link>
            <p className={`shrink-0 text-[10px] font-semibold leading-tight sm:text-xs ${theme.accentText}`}>
              {royaltyFree ? "Free" : `₹${item.price}`}
            </p>
          </div>

          <Link
            href={`/artist/${encodeURIComponent(artistSlug)}`}
            className={`mt-0.5 block truncate text-[9px] font-medium hover:underline sm:text-[11px] ${theme.subtleText}`}
          >
            {artistName}
          </Link>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-0.5 border-t border-current/10 pt-1.5 sm:mt-2.5 sm:gap-1 sm:pt-2">
          <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
            {royaltyFree ? (
              <Link
                href={`/item/${item.id}`}
                className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${theme.accentBg} ${theme.accentHover}`}
              >
                Get
              </Link>
            ) : item.rights === "Bidding" ? (
              <button
                onClick={() => openOrderModal(item)}
                className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${theme.accentBg} ${theme.accentHover}`}
              >
                Bid
              </button>
            ) : (
              <BuyButton
                amount={Number(item.price) * 100}
                name="Fanqart"
                description={item.title}
                customerName={userEmail || undefined}
                email={userEmail || undefined}
                creationId={item.id}
                userId={userId}
                amountInRupees={Number(item.price)}
                orderType={`buy_${item.id}`}
                onBeforeOpen={() => requireAuth()}
                className={`shrink-0 rounded-full px-2 py-0.5 text-[8px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${theme.accentBg} ${theme.accentHover}`}
                onSuccess={() => savePaidOrder(item, Number(item.price), `buy_${item.id}`)}
              >
                Buy
              </BuyButton>
            )}
            {isTextCategory ? (
              <button
                onClick={() => openCollabModal(item, "pitch")}
                title="Compose"
                className={`inline-flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[8px] font-bold transition sm:px-2 sm:py-1 sm:text-[10px] ${theme.buttonOutline}`}
              >
                <Music className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span className="hidden sm:inline">Compose</span>
              </button>
            ) : (
              <button
                onClick={() => openCollabModal(item, "collab")}
                title="Collab"
                className={`inline-flex shrink-0 rounded-full border p-1 transition sm:p-1.5 ${theme.buttonOutline}`}
              >
                <Handshake className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              </button>
            )}
            <button
              onClick={() => addToCart(item)}
              title="Add to Cart"
              className={`inline-flex shrink-0 rounded-full border p-1 transition sm:p-1.5 ${theme.buttonOutline}`}
            >
              <ShoppingCart className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            </button>
          </div>

          <div className="relative shrink-0" data-dismiss-root>
            <button
              type="button"
              onClick={(e) => toggleMenuAtButton(e, rowKey, item, artistName)}
              title="More options"
              aria-expanded={isMenuOpen}
              className={`inline-flex rounded-full border p-1 transition sm:p-1 ${theme.buttonOutline}`}
            >
              <MoreVertical className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderArtistCard = (
    artist: { name: string; slug: string; count: number; score: number; avatar: string | null },
    i: number
  ) => (
    <Link
      key={`artist-${artist.slug}`}
      href={`/artist/${encodeURIComponent(artist.slug)}`}
      className={`flex h-full flex-col items-center justify-between rounded-xl border p-2.5 text-center transition ${theme.cardBg} ${theme.cardBorder}`}
    >
      <div className="flex w-full items-center justify-between">
        <span className={`rounded-full border border-current/20 px-1.5 py-0.5 text-[8px] font-bold sm:text-[10px] ${theme.accentText}`}>
          Artist
        </span>
        <span className={`text-[9px] font-bold ${theme.subtleText}`}>#{i + 1}</span>
      </div>

      <div className="my-2.5 flex flex-col items-center">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-current/30 bg-black/30 sm:h-24 sm:w-24">
          {artist.avatar ? (
            <img src={artist.avatar} alt={artist.name} className="h-full w-full object-cover" />
          ) : (
            <span className={`text-xl font-extrabold ${theme.accentText}`}>
              {artist.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        <p className="mt-2 max-w-full truncate text-xs font-bold sm:text-sm">{artist.name}</p>
        <p className={`text-[10px] ${theme.subtleText}`}>{artist.count} uploads</p>
      </div>

      <span className={`w-full rounded-full border border-current/20 py-1 text-[10px] font-bold ${theme.accentText}`}>
        View Profile
      </span>
    </Link>
  );

  const filterMenus = [
    { id: "genre", label: "Genre", options: GENRE_OPTIONS, selected: selectedGenres, setter: setSelectedGenres },
    { id: "price", label: "Price", options: PRICE_OPTIONS, selected: selectedPrices, setter: setSelectedPrices },
    { id: "mood", label: "Moods", options: moodOptions, selected: selectedMoods, setter: setSelectedMoods },
    { id: "bpm", label: "BPM", options: BPM_OPTIONS, selected: selectedBpms, setter: setSelectedBpms },
    { id: "key", label: "Key", options: keyOptions, selected: selectedKeys, setter: setSelectedKeys },
  ];

  const activeTiers = activeItem ? getLicenseTiers(activeItem) : [];
  const activeChosenTier = activeTiers.find((t) => t.id === selectedTier) || activeTiers[2];
  const cartTotal = cartItems.reduce((sum, it) => sum + Number(it.price || 0), 0);

  return (
    <main className={`min-h-screen transition-colors duration-300 ${theme.bg} ${currentTrack ? "pb-28" : "pb-16"}`}>
      <audio
        ref={audioRef}
        loop={playMode === "repeat"}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => {
          if (playMode !== "repeat") playNext();
        }}
      />

      {/* Navbar */}
      <nav className={`sticky top-0 z-30 border-b backdrop-blur ${theme.navBg}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Sparkles className={`h-6 w-6 ${theme.accentText}`} />
            <span>Fanqart</span>
          </Link>

          <div className={`hidden max-w-sm flex-1 items-center gap-2 rounded-full border px-4 py-2 md:flex ${theme.inputBg}`}>
            <Search className="h-4 w-4 opacity-60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Describe your sound, BPM, mood, artist..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3" data-dismiss-root>
            <button
              onClick={cycleTheme}
              title={`Theme: ${theme.name}`}
              aria-label={`Theme: ${theme.name}`}
              className="flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
            >
              <Palette className={`h-4 w-4 ${theme.accentText}`} />
            </button>

            <button
              onClick={() => {
                if (!requireAuth()) return;
                setShowDmDrawer(true);
              }}
              title="Direct Messages"
              aria-label="Direct Messages"
              className="flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
            >
              <MessageSquare className="h-4 w-4" />
            </button>

            <button
              onClick={() => setShowPerksModal(true)}
              title="Bug Report & Upgrade Perks"
              aria-label="Bug Report & Upgrade Perks"
              className="relative flex items-center gap-1 rounded-full border border-current/15 px-2 py-1 opacity-90 transition hover:opacity-100"
            >
              <Bug className="h-3.5 w-3.5 text-rose-400" />
              {perkCredits > 0 && (
                <span className="rounded-full bg-emerald-500 px-1 text-[9px] font-bold text-white">
                  {perkCredits}
                </span>
              )}
            </button>

            <button
              onClick={() => setShowHelpModal(true)}
              title="Help & Support"
              aria-label="Help & Support"
              className="flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              onClick={() => {
                if (!requireAuth()) return;
                setShowCartModal(true);
              }}
              className="relative flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
              title="Cart"
              aria-label="Cart"
            >
              <ShoppingCart className="h-4 w-4" />
              {cartItems.length > 0 && (
                <span className="absolute -right-1.5 -top-1 rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                  {cartItems.length}
                </span>
              )}
            </button>

            {userEmail ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifModal((prev) => !prev);
                      setShowProfileMenu(false);
                    }}
                    title="Notifications"
                    aria-label="Notifications"
                    className="relative flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />
                    )}
                  </button>

                  {showNotifModal && (
                    <div
                      className={`absolute right-0 top-10 z-40 w-64 rounded-xl border p-3 shadow-2xl ${theme.dropdownBg}`}
                    >
                      <div className="flex items-center justify-between border-b border-current/10 pb-2">
                        <span className="text-xs font-bold">Notifications</span>
                        {unreadNotifCount > 0 && (
                          <button
                            onClick={() => {
                              const next = notifications.map((n) => ({ ...n, read: true }));
                              setNotifications(next);
                              localStorage.setItem("kstudio_notifs", JSON.stringify(next));
                            }}
                            className={`text-[10px] font-semibold ${theme.accentText}`}
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {notifications.length === 0 ? (
                          <p className={`py-3 text-center text-xs ${theme.subtleText}`}>No notifications.</p>
                        ) : (
                          notifications.map((n) => (
                            <p key={n.id} className={`rounded-lg bg-black/15 p-2 text-[11px] ${n.read ? theme.subtleText : ""}`}>
                              {n.text}
                            </p>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={() => {
                      setShowProfileMenu((prev) => !prev);
                      setShowNotifModal(false);
                    }}
                    title="Profile Menu"
                    aria-label="Profile Menu"
                    className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-current/20 bg-black/25 opacity-95 transition hover:opacity-100"
                  >
                    {profile.avatarUrl ? (
                      <img src={profile.avatarUrl} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </button>

                  {showProfileMenu && (
                    <div
                      className={`absolute right-0 top-10 z-40 w-56 rounded-xl border p-1.5 shadow-2xl ${theme.dropdownBg}`}
                    >
                      <div className="border-b border-current/10 px-3 py-2">
                        <p className="truncate text-xs font-bold">{profile.displayName || userEmail}</p>
                        <p className={`truncate text-[10px] ${theme.subtleText}`}>
                          {userEmail} • {profile.provider}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setPasswordStatus(null);
                          setAccountModalTab("account");
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <User className="h-3.5 w-3.5" />
                        Manage Account
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setShowPlansModal(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <Crown className="h-3.5 w-3.5" />
                        Manage Subscription
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setAccountModalTab("settings");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <Settings className="h-3.5 w-3.5" />
                        Settings
                      </button>

                      <Link
                        href="/purchases"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Purchases
                      </Link>

                      <Link
                        href="/privacy"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        Privacy Policy
                      </Link>

                      <Link
                        href="/terms"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Terms &amp; Conditions
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-current/10 px-3 py-2 text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login?mode=login" className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold opacity-85 hover:opacity-100">
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Log In</span>
                </Link>
                <Link href="/login?mode=signup" className="hidden items-center gap-1 px-2 py-1.5 text-xs font-semibold opacity-85 hover:opacity-100 sm:flex">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Sign Up</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                if (!requireAuth()) return;
                router.push("/upload");
              }}
              title="Upload"
              aria-label="Upload"
              className={`flex items-center justify-center rounded-full p-2 text-xs font-bold transition ${theme.accentBg} ${theme.accentHover}`}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-current/10 px-4 py-2 md:hidden">
          <div className={`flex items-center gap-2 rounded-full border px-3.5 py-2 ${theme.inputBg}`}>
            <Search className="h-4 w-4 shrink-0 opacity-60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sound, BPM, mood, artist..."
              className="w-full bg-transparent text-xs outline-none"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery("")} className="opacity-70 hover:opacity-100">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {inlineNotice && (
          <div className="border-t border-current/10 bg-black/40 px-4 py-1.5 text-center text-xs font-medium text-emerald-400">
            {inlineNotice}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      {!discoveryView && (
        <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Discover &amp; Sell Original <span className={theme.accentText}>Creative Work</span>
          </h1>
          <p className={`mx-auto mt-2.5 max-w-2xl text-sm sm:text-base ${theme.subtleText}`}>
            Beats, lyrics, poetry, compositions, cover art, visualizers, and royalty-free packs—directly from creators with exclusive rights and collaboration options.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    selectedCategory === cat ? theme.accentBg : `border ${theme.chipInactive}`
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                if (!requireAuth()) return;
                setSelectedCategory("Favorites");
              }}
              className={`group flex items-center gap-2 rounded-full border px-5 py-2 text-xs font-bold transition-all duration-300 sm:text-sm ${
                selectedCategory === "Favorites"
                  ? "scale-105 border-rose-500 bg-rose-500 text-white shadow-lg shadow-rose-500/35"
                  : "border-rose-500/50 bg-rose-500/10 text-rose-400 hover:scale-105 hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/25"
              }`}
            >
              <Heart className="h-4 w-4 fill-current" />
              <span>Favorites</span>
              {likedIds.length > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {likedIds.length}
                </span>
              )}
            </button>
          </div>
        </section>
      )}

      {/* Collection View */}
      {discoveryView && (
        <section className="mx-auto max-w-6xl px-4 pt-6 pb-2">
          <div className="mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setDiscoveryView(null);
                if (window.history.length > 1) router.back();
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${theme.buttonOutline}`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-1.5 rounded-full border border-current/15 p-1">
              <button type="button" onClick={() => setCollectionLayout("list")} title="Track List" className={`rounded-full p-1.5 ${collectionLayout === "list" ? theme.accentBg : ""}`}>
                <List className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setCollectionLayout("grid")} title="Grid View" className={`rounded-full p-1.5 ${collectionLayout === "grid" ? theme.accentBg : ""}`}>
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 sm:p-6 ${theme.cardBg} ${theme.cardBorder}`}>
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="grid h-36 w-36 shrink-0 grid-cols-2 gap-1 overflow-hidden rounded-xl bg-black/30 p-1 sm:h-44 sm:w-44">
                {collectionItems.slice(0, 4).map((it) =>
                  it.thumbnail_url || it.file_url ? (
                    <img key={it.id} src={it.thumbnail_url || it.file_url || ""} alt={it.title} className="h-full w-full rounded object-cover" />
                  ) : (
                    <div key={it.id} className="flex items-center justify-center rounded bg-black/40">
                      <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
                    </div>
                  )
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}>Fanqart Collection</span>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">{discoveryView.title}</h1>
                <p className={`mt-2 text-xs sm:text-sm ${theme.subtleText}`}>{collectionItems.length} items • Curated for creators &amp; artists</p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSaveCollection(discoveryView.title)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                      savedCollections.includes(discoveryView.title) ? "bg-emerald-500 text-white" : `${theme.accentBg} ${theme.accentHover}`
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {savedCollections.includes(discoveryView.title) ? "Saved" : "Save Collection"}
                  </button>
                  <button type="button" onClick={() => shareCollection(discoveryView.title)} className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}>
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>
                </div>

                <div className="mt-5">
                  <p className={`mb-2 text-[11px] font-bold uppercase tracking-wider ${theme.subtleText}`}>Playlist Style</p>
                  <div className="flex flex-wrap gap-2">
                    {PLAYLIST_STYLES.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setDiscoveryView({ title: discoveryView.title, style })}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                          discoveryView.style === style ? `${theme.accentBg} border-transparent` : theme.buttonOutline
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {collectionLayout === "grid" ? (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {collectionItems.map((item) => renderItemCard(item, `col-${discoveryView.title}`))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {collectionItems.map((item, idx) => (
                    <div key={`col-list-${item.id}`} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${theme.cardBg} ${theme.cardBorder}`}>
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`w-5 text-xs font-bold ${theme.subtleText}`}>{idx + 1}</span>
                        <div className="min-w-0">
                          <Link href={`/item/${item.id}`} className="truncate text-sm font-bold hover:underline">
                            {item.title}
                          </Link>
                          <Link href={`/artist/${encodeURIComponent(getArtistSlug(item))}`} className={`block text-[11px] hover:underline ${theme.accentText}`}>
                            {getArtistDisplayName(item)}
                          </Link>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-extrabold ${theme.accentText}`}>
                          {isRoyaltyFreeItem(item) ? "Free" : `₹${item.price}`}
                        </span>
                        <button onClick={() => openItemPreview(item)} className={`rounded-full border px-3 py-1 text-xs font-bold ${theme.buttonOutline}`}>
                          Preview
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside className={`h-fit rounded-2xl border p-4 ${theme.cardBg} ${theme.cardBorder}`}>
              <h2 className="text-sm font-extrabold tracking-tight">More Playlists</h2>
              <div className="mt-3.5 space-y-2.5">
                {rotatedMorePlaylists.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => setDiscoveryView({ title: card.title, style: discoveryView.style })}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition ${theme.buttonOutline}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{card.title}</p>
                      <p className={`truncate text-[10px] ${theme.subtleText}`}>{card.subtitle}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.accentBg}`}>{creations.length}</span>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Home Filter Row & Carousel Feed */}
      {!discoveryView && (
        <>
          <section className="mx-auto max-w-6xl px-4 pb-6 pt-3">
            <div className="relative flex flex-wrap items-center gap-4" data-dismiss-root>
              <span className={`text-xs font-bold ${theme.subtleText}`}>Filters:</span>

              {filterMenus.map((menu) => {
                const isOpen = openFilter === menu.id;
                const visibleOptions = menu.options.filter((opt) =>
                  opt.toLowerCase().includes(filterSearch.toLowerCase())
                );

                return (
                  <div key={menu.id} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenFilter(isOpen ? null : menu.id);
                        setFilterSearch("");
                      }}
                      className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                        menu.selected.length > 0 ? theme.accentBg : "hover:bg-white/10"
                      }`}
                    >
                      <span>{menu.label}</span>
                      {menu.selected.length > 0 && <span className="rounded-full bg-black/25 px-1.5 text-[10px]">{menu.selected.length}</span>}
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {isOpen && (
                      <div className={`absolute left-0 top-9 z-40 w-60 rounded-xl border p-2.5 shadow-2xl ${theme.dropdownBg}`}>
                        <input
                          type="text"
                          value={filterSearch}
                          onChange={(e) => setFilterSearch(e.target.value)}
                          placeholder={`Search ${menu.label}...`}
                          className={`mb-2 w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none ${theme.inputBg}`}
                        />
                        <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                          {visibleOptions.map((opt) => (
                            <label key={opt} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs hover:bg-black/15">
                              <input
                                type="checkbox"
                                checked={menu.selected.includes(opt)}
                                onChange={() => toggleFilterOption(opt, menu.selected, menu.setter)}
                                className="h-3.5 w-3.5 rounded accent-emerald-500"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {(activeFilterCount > 0 || searchQuery.trim()) && (
                <button onClick={clearAllFilters} className="ml-auto text-xs font-semibold text-rose-500 hover:underline">
                  Clear Filters
                </button>
              )}
            </div>
          </section>

          <section className="mx-auto max-w-6xl space-y-6 px-2 sm:px-4">
            {loading ? (
              <p className={`text-center text-sm ${theme.subtleText}`}>Loading creations...</p>
            ) : showCarouselMode ? (
              <div className="space-y-4">
                <ItemRowCarousel title="Top Picks" items={topPicksItems} onSeeAll={() => setDiscoveryView({ title: "Top Picks", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "top")} />
                <ItemRowCarousel title="Trending" items={trendingItems} onSeeAll={() => setDiscoveryView({ title: "Trending", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "trend")} />

                {/* Trending Artists as item cards with circular avatar */}
                <ItemRowCarousel
                  title="Trending Artists"
                  items={trendingArtists.map((a, idx) => ({
                    id: -(idx + 1),
                    title: a.name,
                    category: "Artist",
                    price: 0,
                    bpm: null,
                    key_scale: null,
                    mood: null,
                    lyrics_text: null,
                    rights: "Artist",
                    file_url: null,
                    thumbnail_url: a.avatar,
                    created_at: "",
                    artist_name: a.name,
                    user_id: a.slug,
                  }))}
                  onSeeAll={() => {
                    if (trendingArtists[0]) {
                      router.push(`/artist/${encodeURIComponent(trendingArtists[0].slug)}`);
                    }
                  }}
                  renderCard={(fakeItem) => {
                    const idx = Math.abs(fakeItem.id) - 1;
                    const artist = trendingArtists[idx];
                    if (!artist) return null;
                    return renderArtistCard(artist, idx);
                  }}
                />

                <ItemRowCarousel title="Top 10 of the Week" items={top10WeeklyItems} onSeeAll={() => setDiscoveryView({ title: "Top 10 of the Week", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "wk10")} />
                <ItemRowCarousel title="Royalty-Free" items={royaltyFreeItems} onSeeAll={() => setDiscoveryView({ title: "Royalty-Free", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "rf")} />
                <ItemRowCarousel title="Recommended for You" items={recommendedItems} onSeeAll={() => setDiscoveryView({ title: "Recommended for You", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "rec")} />
                <ItemRowCarousel title="New" items={newItems} onSeeAll={() => setDiscoveryView({ title: "New", style: "Curated Mix" })} renderCard={(item) => renderItemCard(item, "new")} />

                {/* Best Collaborators Got Funding */}
                <div className={`rounded-2xl border p-4 sm:p-5 ${theme.cardBg} ${theme.cardBorder}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-base font-extrabold sm:text-lg">
                      <Trophy className={`h-4 w-4 ${theme.accentText}`} />
                      <span>Best Collaborators — Funded Projects</span>
                    </h2>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">Creator Grants</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {FUNDED_COLLABS.map((proj) => (
                      <div key={proj.id} className={`rounded-xl border p-3.5 ${theme.buttonOutline}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[11px] font-bold ${theme.accentText}`}>{proj.duo}</span>
                          <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">{proj.grant}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold">{proj.title}</p>
                        <p className={`mt-1 text-xs ${theme.subtleText}`}>{proj.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : filteredCreations.length === 0 ? (
              <div className={`rounded-2xl border p-10 text-center ${theme.cardBg} ${theme.cardBorder}`}>
                <p className={theme.subtleText}>
                  {selectedCategory === "Favorites" ? "No favorites yet. Click the heart icon on any item to save it here." : "No creations match your current filters."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5 lg:gap-4">
                {filteredCreations.map((item) => renderItemCard(item, "feed"))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Floating 3-dots Pop-up (Unclipped, direct pop-up without scroll) */}
      {menuState && (
        <div
          data-dismiss-root
          style={{ top: menuState.top, left: menuState.left, width: 148 }}
          className={`fixed z-[999] rounded-xl border p-1 shadow-2xl ${theme.dropdownBg}`}
        >
          <Link
            href={`/item/${menuState.item.id}`}
            onClick={() => setMenuState(null)}
            className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Details
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!requireAuth()) return;
              setDmRecipient(menuState.item.user_email || menuState.artistName);
              setShowDmDrawer(true);
              setMenuState(null);
            }}
            className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            DM Artist
          </button>
          <button
            type="button"
            onClick={() => {
              handleShare(menuState.item);
              setMenuState(null);
            }}
            className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
          >
            {copiedId === menuState.item.id ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copiedId === menuState.item.id ? "Copied!" : "Share"}
          </button>
        </div>
      )}

      {/* Footer (Refund Policy removed, Privacy Policy -> /privacy) */}
      <footer className={`mt-16 border-t ${theme.navBg}`}>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 text-xl font-bold">
                <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
                <span>Fanqart</span>
              </div>
              <p className={`mt-3 text-xs leading-relaxed ${theme.subtleText}`}>
                A modern marketplace for original beats, lyrics, poetry, compositions, cover art, and visualizers.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!requireAuth()) return;
                  router.push("/upload");
                }}
                className={`mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition ${theme.accentBg} ${theme.accentHover}`}
              >
                <Plus className="h-3.5 w-3.5" />
                Start Selling
              </button>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Company</h4>
              <ul className={`space-y-2 text-xs ${theme.subtleText}`}>
                <li><Link href="/terms" className="hover:underline">Terms &amp; Conditions</Link></li>
                <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
                <li><Link href="/contact" className="hover:underline">Contact Us</Link></li>
<li><Link href="/about" className="hover:underline">About Us</Link></li>
<li><Link href="/follow" className="hover:underline">Follow Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Support</h4>
              <ul className={`space-y-2 text-xs ${theme.subtleText}`}>
                <li><Link href="/login?mode=signup" className="hover:underline">Sign Up</Link></li>
                <li><Link href="/login?mode=login" className="hover:underline">Log In</Link></li>
                <li><button type="button" onClick={() => { if (!requireAuth()) return; router.push("/upload"); }} className="hover:underline">Start Selling</button></li>
                <li><button onClick={() => setShowPlansModal(true)} className="hover:underline">Subscription Plans</button></li>
                <li><button onClick={() => setShowPerksModal(true)} className="hover:underline">Bug &amp; Upgrade Perks</button></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Explore</h4>
              <ul className={`space-y-2 text-xs ${theme.subtleText}`}>
                <li><button onClick={() => { setDiscoveryView(null); setSelectedCategory("Royalty-Free"); }} className="hover:underline">Royalty-Free</button></li>
                <li><button onClick={() => { setDiscoveryView(null); setSelectedCategory("Composition"); }} className="hover:underline">Compositions</button></li>
                <li><button onClick={() => { setDiscoveryView({ title: "Top 10 of the Week", style: "Curated Mix" }); }} className="hover:underline">Top 10 of the Week</button></li>
                <li><button onClick={() => { setDiscoveryView({ title: "Trending", style: "Curated Mix" }); }} className="hover:underline">Trending Creations</button></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Accepted Payments</h4>
              <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><Smartphone className="h-3.5 w-3.5 text-emerald-400" />UPI</span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><CreditCard className="h-3.5 w-3.5 text-sky-400" />VISA</span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><CreditCard className="h-3.5 w-3.5 text-rose-400" />MC</span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><CreditCard className="h-3.5 w-3.5 text-orange-400" />RuPay</span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><QrCode className="h-3.5 w-3.5 text-amber-400" />QR Pay</span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2"><Building2 className="h-3.5 w-3.5 text-indigo-400" />Bank</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-current/10 pt-6 sm:flex-row">
            <p className={`text-xs ${theme.subtleText}`}>© 2026 Fanqart. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Profile Account / Settings Modal */}
      {accountModalTab && (
        <div onClick={() => setAccountModalTab(null)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <h3 className="text-lg font-bold">
                {accountModalTab === "settings" ? "Settings" : "Manage Account"}
              </h3>
              <button onClick={() => setAccountModalTab(null)}><X className="h-5 w-5" /></button>
            </div>

            {accountModalTab === "settings" && (
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                  <p className="font-bold">Playback Mode</p>
                  <p className={`mt-1 text-xs ${theme.subtleText}`}>
                    Active mode: {playMode === "order" ? "In Order" : playMode === "repeat" ? "Loop Track" : "Shuffle"}
                  </p>
                </div>
                <div className="flex gap-3 text-xs">
                  <Link href="/privacy" className="underline">Privacy Policy</Link>
                  <Link href="/terms" className="underline">Terms &amp; Conditions</Link>
                </div>
              </div>
            )}

            {accountModalTab === "account" && (
              <div className="mt-4 space-y-5 text-sm">
                <form onSubmit={handleSaveProfile} className="space-y-3">
                  <p className={`text-xs ${theme.subtleText}`}>Synced from {profile.provider} ({userEmail || "Guest"})</p>
                  <input type="text" value={editDisplayName} onChange={(e) => setEditDisplayName(e.target.value)} placeholder="Display / Artist Name" className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${theme.inputBg}`} />
                  <input type="url" value={editAvatarUrl} onChange={(e) => setEditAvatarUrl(e.target.value)} placeholder="Avatar URL (auto-fetched from Google/Facebook)" className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${theme.inputBg}`} />
                  <textarea rows={3} value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Short bio..." className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${theme.inputBg}`} />
                  <button type="submit" disabled={savingProfile} className={`w-full rounded-xl py-2.5 text-xs font-bold ${theme.accentBg} ${theme.accentHover}`}>
                    {savingProfile ? "Saving..." : "Save Profile Changes"}
                  </button>
                </form>

                <form onSubmit={handleChangePassword} className="space-y-2.5 border-t border-current/10 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <KeyRound className={`h-3.5 w-3.5 ${theme.accentText}`} />
                    <span>Change Password</span>
                  </div>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)" className={`w-full rounded-xl border px-3.5 py-2 text-xs outline-none ${theme.inputBg}`} />
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className={`w-full rounded-xl border px-3.5 py-2 text-xs outline-none ${theme.inputBg}`} />
                  {passwordStatus && (
                    <p className={`text-xs ${passwordStatus.includes("successfully") ? "text-emerald-400" : "text-rose-400"}`}>
                      {passwordStatus}
                    </p>
                  )}
                  <button type="submit" disabled={updatingPassword} className={`w-full rounded-xl border py-2 text-xs font-bold ${theme.buttonOutline}`}>
                    {updatingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subscription Plans Modal */}
      {showPlansModal && (
        <div onClick={() => setShowPlansModal(false)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-3xl rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <h3 className="text-lg font-bold">Manage Subscription</h3>
              <button onClick={() => setShowPlansModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div key={plan.id} className={`flex flex-col justify-between rounded-xl border p-4 ${theme.buttonOutline}`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-extrabold">{plan.name}</p>
                      {plan.badge && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.accentBg}`}>{plan.badge}</span>}
                    </div>
                    <p className={`mt-2 text-xl font-extrabold ${theme.accentText}`}>{plan.price}</p>
                    <ul className={`mt-3 space-y-1.5 text-xs ${theme.subtleText}`}>
                      {plan.perks.map((p) => <li key={p}>• {p}</li>)}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan.id, plan.name)}
                    className={`mt-4 w-full rounded-xl py-2 text-xs font-bold ${activePlanId === plan.id ? "bg-emerald-500 text-white" : `${theme.accentBg} ${theme.accentHover}`}`}
                  >
                    {activePlanId === plan.id ? "Active Plan" : "Choose Plan"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Secured DM Drawer */}
      {showDmDrawer && (
        <div onClick={() => setShowDmDrawer(false)} className="fixed inset-0 z-50 flex justify-end overflow-hidden bg-black/80">
          <div onClick={(e) => e.stopPropagation()} className={`flex h-full w-full max-w-md flex-col border-l p-5 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <div>
                <h3 className="text-base font-bold">Direct Messages</h3>
                <p className={`text-[11px] ${theme.subtleText}`}>Rate-limited • Block &amp; Report enabled</p>
              </div>
              <button onClick={() => setShowDmDrawer(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-3 flex gap-2">
              <input type="text" value={dmRecipient} onChange={(e) => setDmRecipient(e.target.value)} placeholder="Artist email or handle..." className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${theme.inputBg}`} />
              <button type="button" onClick={handleBlockRecipient} title="Block/Unblock" className={`rounded-xl border px-2.5 ${theme.buttonOutline}`}><Ban className="h-4 w-4 text-rose-400" /></button>
              <button type="button" onClick={handleReportRecipient} title="Report" className={`rounded-xl border px-2.5 ${theme.buttonOutline}`}><Flag className="h-4 w-4 text-amber-400" /></button>
            </div>
            {dmNotice && <p className="mt-2 text-xs text-amber-300">{dmNotice}</p>}
            <div className="my-3 flex-1 space-y-2 overflow-y-auto rounded-xl border border-current/10 bg-black/25 p-3">
              {dmMessages.length === 0 ? (
                <p className={`text-center text-xs ${theme.subtleText}`}>Start a safe conversation with a creator.</p>
              ) : (
                dmMessages.map((m) => (
                  <div key={m.id} className="rounded-lg border border-current/10 bg-black/30 p-2.5 text-xs">
                    <p className={`text-[10px] font-bold ${theme.accentText}`}>To: {m.recipient}</p>
                    <p className="mt-0.5">{m.body}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendDm} className="flex gap-2">
              <input type="text" value={dmDraft} onChange={(e) => setDmDraft(e.target.value)} placeholder="Write a message..." className={`flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${theme.inputBg}`} />
              <button type="submit" className={`rounded-xl px-4 py-2 text-xs font-bold ${theme.accentBg}`}>Send</button>
            </form>
          </div>
        </div>
      )}

      {/* Bug Report & Upgrade Perks Modal */}
      {showPerksModal && (
        <div onClick={() => setShowPerksModal(false)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <Bug className="h-4 w-4 text-rose-400" />
                  <span>Bug &amp; Upgrade Perks</span>
                </h3>
                <p className={`text-xs ${theme.subtleText}`}>Your balance: {perkCredits} Perk Credits</p>
              </div>
              <button onClick={() => setShowPerksModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleBugPerkSubmit} className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setReportType("bug")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold ${reportType === "bug" ? theme.accentBg : theme.buttonOutline}`}>
                  <Bug className="h-3.5 w-3.5" />
                  Report Bug
                </button>
                <button type="button" onClick={() => setReportType("upgrade")} className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold ${reportType === "upgrade" ? theme.accentBg : theme.buttonOutline}`}>
                  Suggest Upgrade
                </button>
              </div>
              <input type="text" required value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} placeholder="Short summary..." className={`w-full rounded-xl border px-3.5 py-2 text-xs outline-none ${theme.inputBg}`} />
              <textarea rows={3} required value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Steps to reproduce or upgrade idea..." className={`w-full rounded-xl border px-3.5 py-2 text-xs outline-none ${theme.inputBg}`} />
              <button type="submit" disabled={submittingReport} className={`w-full rounded-xl py-2.5 text-xs font-bold ${theme.accentBg}`}>
                {submittingReport ? "Submitting..." : "Submit & Claim +25 Credits"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Help Center Modal */}
      {showHelpModal && (
        <div onClick={() => setShowHelpModal(false)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <h3 className="text-lg font-bold">Help &amp; Support</h3>
              <button onClick={() => setShowHelpModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                <p className="font-bold">How do licenses work?</p>
                <p className={`mt-1 text-xs ${theme.subtleText}`}>Click Buy on any creation to compare WAV, WAV + Stems, and Exclusive rights before checkout.</p>
              </div>
              <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                <p className="font-bold">How do collaborations &amp; compose work?</p>
                <p className={`mt-1 text-xs ${theme.subtleText}`}>Click Compose on Lyrics/Poetry or Collab on any track to send a pitch directly.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Music Player */}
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
            className="block h-1 w-full cursor-pointer accent-emerald-500"
          />

          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-black/30">
                {currentTrack.thumbnail_url ? (
                  <img src={currentTrack.thumbnail_url} alt={currentTrack.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><Music className={`h-5 w-5 ${theme.accentText}`} /></div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{currentTrack.title}</p>
                <p className={`text-[11px] ${theme.subtleText}`}>
                  {currentTrack.bpm ? `${currentTrack.bpm} BPM • ` : ""}▶ {playCounts[currentTrack.id] || 1} plays
                </p>
              </div>
              <button onClick={() => toggleLike(currentTrack)} className="hidden sm:block">
                <Heart className={`h-4 w-4 ${likedIds.includes(currentTrack.id) ? "fill-rose-500 text-rose-500" : theme.subtleText}`} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={cyclePlayMode} className={`rounded-lg border p-1.5 text-xs ${theme.buttonOutline}`}>
                {playMode === "order" && <ListOrdered className="h-4 w-4" />}
                {playMode === "repeat" && <Repeat className={`h-4 w-4 ${theme.accentText}`} />}
                {playMode === "shuffle" && <Shuffle className={`h-4 w-4 ${theme.accentText}`} />}
              </button>
              <button onClick={playPrev} title="Previous"><SkipBack className="h-4 w-4" /></button>
              <button onClick={() => playTrack(currentTrack)} className={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg ${theme.accentBg} ${theme.accentHover}`}>
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 pl-0.5" />}
              </button>
              <button onClick={playNext} title="Next"><SkipForward className="h-4 w-4" /></button>
              <span className={`hidden text-xs md:inline ${theme.subtleText}`}>{formatTime(currentTime)} / {formatTime(duration)}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 lg:flex">
                <button onClick={toggleMute}>{isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</button>
                <input type="range" min={0} max={1} step={0.05} value={isMuted ? 0 : volume} onChange={(e) => handleVolumeChange(Number(e.target.value))} className="h-1 w-20 cursor-pointer accent-emerald-500" />
              </div>
              <button onClick={() => openOrderModal(currentTrack)} className={`rounded-full px-4 py-2 text-xs font-extrabold ${theme.accentBg}`}>₹{currentTrack.price}</button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Cart Modal */}
      {showCartModal && (
        <div onClick={() => setShowCartModal(false)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <div><h3 className="text-lg font-bold">Your Cart ({cartItems.length})</h3><p className={`text-xs ${theme.subtleText}`}>Full item details before checkout</p></div>
              <button onClick={() => setShowCartModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {cartItems.length === 0 ? (
                <p className={`py-6 text-center text-sm ${theme.subtleText}`}>Your cart is currently empty.</p>
              ) : (
                cartItems.map((it) => (
                  <div key={it.id} className="flex items-start gap-3 rounded-xl border border-current/10 bg-black/15 p-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-black/30">
                      {it.thumbnail_url || it.file_url ? (
                        <img src={it.thumbnail_url || it.file_url || ""} alt={it.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">{getCategoryIcon(it.category)}</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/item/${it.id}`} onClick={() => setShowCartModal(false)} className="truncate text-sm font-bold hover:underline">
                        {it.title}
                      </Link>
                      <p className={`text-[11px] ${theme.subtleText}`}>
                        {getArtistDisplayName(it)} • {it.category} • {it.rights}
                      </p>
                      <p className={`mt-0.5 text-[10px] ${theme.subtleText}`}>
                        {[it.bpm ? `${it.bpm} BPM` : null, it.key_scale || null, it.mood || null].filter(Boolean).join(" • ") || "Digital Creation"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`text-sm font-extrabold ${theme.accentText}`}>
                        {isRoyaltyFreeItem(it) ? "Free" : `₹${Number(it.price || 0).toLocaleString("en-IN")}`}
                      </span>
                      <button onClick={() => removeFromCart(it.id)} className="text-rose-500 hover:opacity-80" title="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cartItems.length > 0 && (
              <div className="mt-5 space-y-2 border-t border-current/10 pt-4">
                <div className="flex justify-between pt-1 text-base font-extrabold"><span>Total</span><span className={theme.accentText}>₹{cartTotal.toLocaleString("en-IN")}</span></div>
                <button onClick={() => { const first = cartItems[0]; setShowCartModal(false); openOrderModal(first); }} className={`mt-2 w-full rounded-xl py-3 text-sm font-bold ${theme.accentBg} ${theme.accentHover}`}>Proceed to Checkout</button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeItem && activeChosenTier && (
        <div onClick={() => setActiveItem(null)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 p-5">
              <div><h3 className="text-base font-extrabold uppercase">{activeItem.title}</h3><p className="text-xs text-amber-400">{activeItem.category}</p></div>
              <button onClick={() => setActiveItem(null)}><X className="h-5 w-5" /></button>
            </div>
            {checkoutStep === "license" ? (
              <div className="p-5 sm:p-6">
                <p className="mb-3 text-sm font-semibold">Choose your license</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {activeTiers.map((tier) => (
                    <button key={tier.id} type="button" onClick={() => setSelectedTier(tier.id)} className={`relative rounded-xl border p-4 text-left ${selectedTier === tier.id ? "border-amber-400 bg-amber-500/20" : "border-zinc-800 bg-zinc-900"}`}>
                      {tier.badge && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-black">★ {tier.badge}</span>}
                      <p className="text-xs font-semibold">{tier.name}</p>
                      <p className="mt-2 text-lg font-extrabold">₹{tier.price.toLocaleString("en-IN")}</p>
                      <p className="mt-1 text-[11px] text-zinc-400">{tier.desc}</p>
                    </button>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center sm:grid-cols-3">
                  <div><Disc3 className="mx-auto mb-1 h-5 w-5 text-zinc-400" /><p className="text-xs font-bold">{activeChosenTier.fileFormat}</p></div>
                  <div><Radio className="mx-auto mb-1 h-5 w-5 text-amber-400" /><p className="text-xs font-bold">{activeChosenTier.usageRights}</p></div>
                  <div><Mic className="mx-auto mb-1 h-5 w-5 text-zinc-400" /><p className="text-xs font-bold">{activeChosenTier.masterRecordings}</p></div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
                  <p className="text-xl font-extrabold text-amber-400">₹{activeChosenTier.price.toLocaleString("en-IN")}</p>
                  <div className="flex gap-2">
                    <button onClick={() => addToCart(activeItem)} className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold">Add to Cart</button>
                    <button onClick={() => setCheckoutStep("payment")} className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold text-zinc-950">Buy Now</button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4 p-6">
                <button type="button" onClick={() => setCheckoutStep("license")} className="text-xs font-semibold text-amber-400 hover:underline">← Back to License Selection</button>
                <input type="email" required value={buyerEmailInput} onChange={(e) => setBuyerEmailInput(e.target.value)} placeholder="buyer@example.com" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-amber-400" />
                <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  {(["qr", "upi", "card", "netbanking"] as PaymentMethod[]).map((m) => (
                    <button key={m} type="button" onClick={() => setPaymentMethod(m)} className={`rounded-xl border py-2.5 font-bold uppercase transition ${paymentMethod === m ? "border-amber-400 bg-amber-400/20 text-amber-300" : "border-zinc-700 bg-zinc-900 text-zinc-300"}`}>
                      {m === "qr" ? "QR Code" : m === "upi" ? "UPI ID" : m === "card" ? "Card" : "Bank"}
                    </button>
                  ))}
                </div>
                {paymentMethod === "qr" && (
                  <div className="rounded-xl border border-zinc-800 bg-white p-4 text-center text-zinc-900">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`upi://pay?pa=fanqart@upi&pn=Fanqart&am=${activeChosenTier.price}&cu=INR`)}`} alt="UPI QR Code" className="mx-auto h-36 w-36 rounded-lg" />
                    <p className="mt-2 text-xs font-bold">Scan with GPay, PhonePe, or Paytm</p>
                  </div>
                )}
                {paymentMethod === "upi" && (
                  <input type="text" required value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="Enter your UPI ID (e.g., yourname@upi)" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-amber-400" />
                )}
                {orderError && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">{orderError}</p>}
                <button type="submit" disabled={submittingOrder} className="w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300">
                  {submittingOrder ? "Processing..." : `Confirm Order (₹${activeChosenTier.price.toLocaleString("en-IN")})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {collabItem && (
        <div onClick={() => setCollabItem(null)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">Connect: {collabItem.title}</h3><button onClick={() => setCollabItem(null)}><X className="h-5 w-5" /></button></div>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-zinc-900 p-1">
              <button onClick={() => setCollabMode("collab")} className={`rounded-lg py-2 text-xs font-bold ${collabMode === "collab" ? "bg-amber-400 text-zinc-950" : "text-zinc-400"}`}>Ask for Collab</button>
              <button onClick={() => setCollabMode("pitch")} className={`rounded-lg py-2 text-xs font-bold ${collabMode === "pitch" ? "bg-amber-400 text-zinc-950" : "text-zinc-400"}`}>Pitch</button>
            </div>
            <form onSubmit={handleCollabSubmit} className="mt-4 space-y-3">
              <input type="text" required value={collabName} onChange={(e) => setCollabName(e.target.value)} placeholder="Your Artist Name" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm" />
              <input type="email" required value={collabEmail} onChange={(e) => setCollabEmail(e.target.value)} placeholder="artist@example.com" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm" />
              {collabMode === "pitch" && (
                <div className="rounded-xl border-2 border-dashed border-zinc-700 p-4 text-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400/20 px-4 py-2 text-xs font-bold text-amber-300">
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{pitchFileName ? "Change File" : "Upload Composed File"}</span>
                    <input type="file" onChange={handlePitchFileChange} className="hidden" />
                  </label>
                  {pitchFileName && (
                    <div className="mt-3 text-left text-[11px]">
                      <div className="mb-1 flex justify-between"><span className="truncate">{pitchFileName}</span><span>{pitchFileProgress === 100 && !pitchFileUploading ? <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-400" /> : `${pitchFileProgress}%`}</span></div>
                      <div className="h-1.5 w-full rounded bg-zinc-800"><div className="h-full rounded bg-amber-400" style={{ width: `${pitchFileProgress}%` }} /></div>
                    </div>
                  )}
                </div>
              )}
              <textarea rows={4} required value={collabMessage} onChange={(e) => setCollabMessage(e.target.value)} placeholder="Description or message..." className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm" />
              {collabError && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">{collabError}</p>}
              <button type="submit" disabled={submittingCollab || pitchFileUploading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950">
                <Send className="h-4 w-4" />
                {collabMode === "collab" ? "Send Collab Request" : "Send Pitch"}
              </button>
            </form>
          </div>
        </div>
      )}

      {readItem && (
        <div className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${theme.bg}`}>
          <div className={`flex shrink-0 items-center justify-between border-b px-6 py-4 ${theme.navBg}`}>
            <div><h2 className="text-xl font-extrabold sm:text-2xl">{readItem.title}</h2><p className={`text-xs font-semibold ${theme.accentText}`}>{readItem.category} • {getArtistDisplayName(readItem)}</p></div>
            <div className="flex items-center gap-2">
              <button onClick={() => { const target = readItem; setReadItem(null); openCollabModal(target, "pitch"); }} className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${theme.accentBg}`}>
                <Music className="h-4 w-4" />Compose
              </button>
              <button onClick={() => setReadItem(null)} className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${theme.buttonOutline}`}><X className="h-4 w-4" />Close</button>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-8 sm:px-12">
            <div className="mx-auto max-w-3xl whitespace-pre-wrap text-base leading-relaxed sm:text-lg">{readItem.lyrics_text || "No preview text available."}</div>
          </div>
        </div>
      )}

      {viewImageItem && (
        <div onClick={() => setViewImageItem(null)} className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black">
          <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-between border-b border-white/10 px-6 py-4 text-white"><h2 className="text-lg font-extrabold">{viewImageItem.title}</h2><button onClick={() => setViewImageItem(null)} className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10"><X className="h-4 w-4" />Close</button></div>
          <div className="flex flex-1 items-center justify-center p-6">{viewImageItem.file_url && <img src={viewImageItem.file_url} alt={viewImageItem.title} className="max-h-[82vh] max-w-full rounded-xl object-contain shadow-2xl" />}</div>
        </div>
      )}

      {/* Custom Fanqart Visualiser Player */}
      {watchVideoItem && (
        <div
          onClick={() => setWatchVideoItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6 backdrop-blur-md"
        >
          <div
            ref={visualiserStageRef}
            onClick={(e) => e.stopPropagation()}
            className={`flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${theme.solidDrawerBg}`}
          >
            <div className="flex items-center justify-between border-b border-current/15 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${theme.accentText}`}>
                  Fanqart Visualiser Player
                </span>
                <h2 className="truncate text-base font-extrabold sm:text-lg">{watchVideoItem.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/item/${watchVideoItem.id}`}
                  onClick={() => setWatchVideoItem(null)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold ${theme.buttonOutline}`}
                >
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => setWatchVideoItem(null)}
                  className={`rounded-full border p-2 ${theme.buttonOutline}`}
                  aria-label="Close visualiser"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex aspect-video w-full items-center justify-center bg-black">
              {watchVideoItem.file_url ? (
                <video
                  ref={visualiserVideoRef}
                  src={watchVideoItem.file_url}
                  autoPlay
                  loop={visLoop}
                  playsInline
                  controls={false}
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  onTimeUpdate={() => setVisTime(visualiserVideoRef.current?.currentTime || 0)}
                  onLoadedMetadata={() => {
                    const el = visualiserVideoRef.current;
                    if (!el) return;
                    setVisDuration(el.duration || 0);
                    el.playbackRate = visRate;
                    el.volume = visMuted ? 0 : visVolume;
                  }}
                  onPlay={() => setVisPlaying(true)}
                  onPause={() => setVisPlaying(false)}
                  onClick={() => {
                    const el = visualiserVideoRef.current;
                    if (!el) return;
                    if (el.paused) el.play().catch(() => {});
                    else el.pause();
                  }}
                  className="h-full w-full cursor-pointer object-contain"
                />
              ) : (
                <p className="text-sm text-zinc-400">No visualiser video available.</p>
              )}
            </div>

            <div className="space-y-3 border-t border-current/15 px-4 py-3.5 sm:px-6">
              <input
                type="range"
                min={0}
                max={visDuration || 100}
                value={visTime}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  setVisTime(t);
                  if (visualiserVideoRef.current) visualiserVideoRef.current.currentTime = t;
                }}
                className="h-1.5 w-full cursor-pointer accent-emerald-500"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const el = visualiserVideoRef.current;
                      if (!el) return;
                      if (el.paused) el.play().catch(() => {});
                      else el.pause();
                    }}
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${theme.accentBg}`}
                  >
                    {visPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 pl-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !visMuted;
                      setVisMuted(next);
                      if (visualiserVideoRef.current) {
                        visualiserVideoRef.current.volume = next ? 0 : visVolume;
                      }
                    }}
                    className={`rounded-full border p-2 ${theme.buttonOutline}`}
                  >
                    {visMuted || visVolume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={visMuted ? 0 : visVolume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVisVolume(v);
                      setVisMuted(v === 0);
                      if (visualiserVideoRef.current) visualiserVideoRef.current.volume = v;
                    }}
                    className="hidden h-1 w-20 cursor-pointer accent-emerald-500 sm:block"
                  />

                  <span className={`text-xs ${theme.subtleText}`}>
                    {formatTime(visTime)} / {formatTime(visDuration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVisLoop((prev) => !prev)}
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${visLoop ? theme.accentBg : theme.buttonOutline}`}
                  >
                    Loop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const rates = [1, 1.25, 1.5, 0.75];
                      const nextRate = rates[(rates.indexOf(visRate) + 1) % rates.length];
                      setVisRate(nextRate);
                      if (visualiserVideoRef.current) visualiserVideoRef.current.playbackRate = nextRate;
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    {visRate}x
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const stage = visualiserStageRef.current;
                      if (!stage) return;
                      if (document.fullscreenElement) {
                        document.exitFullscreen().catch(() => {});
                      } else {
                        stage.requestFullscreen?.().catch(() => {});
                      }
                    }}
                    className={`rounded-full border p-2 ${theme.buttonOutline}`}
                    title="Stage Fullscreen"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editItem && (
        <div onClick={() => setEditItem(null)} className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/80 p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-2xl ${theme.solidDrawerBg}`}>
            <div className="flex items-center justify-between border-b border-current/10 pb-3"><div><h3 className="text-lg font-bold">Edit {editItem.category}</h3><p className={`text-xs ${theme.subtleText}`}>Update your upload details</p></div><button onClick={() => setEditItem(null)}><X className="h-5 w-5" /></button></div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div><label className="mb-1 block text-xs font-semibold">Title</label><input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`} /></div>
              {editItem.category !== "Cover Art" && (
                <div className="rounded-xl border-2 border-dashed border-current/20 p-4 text-center">
                  {editThumbUrl && <img src={editThumbUrl} alt="Current Cover Art" className="mx-auto mb-3 aspect-square h-24 w-24 rounded-lg object-cover" />}
                  <label className={`mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}><ImageIcon className="h-3.5 w-3.5" /><span>{editThumbUrl ? "Replace Cover Art" : "Upload Cover Art"}</span><input type="file" accept="image/*" onChange={handleEditThumbChange} className="hidden" /></label>
                  {editThumbName && <p className="mt-2 text-xs">{editThumbUploading ? `${editThumbProgress}%` : editThumbName}</p>}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs font-semibold">Price (₹ INR)</label><input type="number" required value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`} /></div>
                <div><label className="mb-1 block text-xs font-semibold">Licensing Rights</label><select value={editRights} onChange={(e) => setEditRights(e.target.value)} className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}><option value="Exclusive" className="text-black">Exclusive</option><option value="Non-Exclusive" className="text-black">Non-Exclusive</option><option value="Bidding" className="text-black">Bidding</option><option value="Royalty-Free" className="text-black">Royalty-Free</option></select></div>
              </div>
              {editError && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">{editError}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-4">
                <button type="button" onClick={() => handleDeleteCreation(editItem.id, editItem.title)} className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditItem(null)} className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${theme.buttonOutline}`}>Cancel</button>
                  <button type="submit" disabled={savingEdit || editThumbUploading} className={`rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50 ${theme.accentBg} ${theme.accentHover}`}>{editThumbUploading ? "Uploading..." : savingEdit ? "Saving..." : "Save Changes"}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}