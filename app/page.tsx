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
  Download,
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

type ThemeKey = "beat22" | "gold" | "purple" | "white";
type PlayMode = "order" | "repeat" | "shuffle";
type PaymentMethod = "upi" | "qr" | "card" | "netbanking";
type PlaylistStyle =
  | "Curated Mix"
  | "Beat"
  | "Lyrics"
  | "Poetry"
  | "Cover Art"
  | "Visualiser"
  | "Sample Pack";

type CollectionTitle = "Top Picks" | "Trending" | "Recommended for You" | "New";

type DiscoveryView = {
  title: CollectionTitle;
  style: PlaylistStyle;
};

const CATEGORIES = [
  "All",
  "Beat",
  "Lyrics",
  "Poetry",
  "Cover Art",
  "Visualiser",
  "Sample Pack",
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
  "Cover Art",
  "Visualiser",
  "Sample Pack",
];

const ALL_COLLECTIONS: { title: CollectionTitle; subtitle: string }[] = [
  { title: "Top Picks", subtitle: "Highest-valued studio releases" },
  { title: "Trending", subtitle: "Most played right now" },
  { title: "Recommended for You", subtitle: "Matched to your taste & saves" },
  { title: "New", subtitle: "Latest uploads across K Studio" },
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
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    playerBg: string;
    chipInactive: string;
    buttonOutline: string;
  }
> = {
  beat22: {
    name: "Midnight Blue",
    isLight: false,
    bg: "bg-[#050b1f] text-slate-100",
    navBg: "bg-[#07112e]/95 border-blue-900/50",
    cardBg: "bg-[#0b1636]",
    cardBorder: "border-blue-900/40 hover:border-blue-500/60",
    inputBg: "bg-black/30 border-white/10 text-white placeholder:text-slate-400",
    dropdownBg: "bg-[#0d1b42] border-blue-800/70 text-slate-100",
    subtleText: "text-slate-400",
    accentText: "text-sky-400",
    accentBg: "bg-blue-500 text-white",
    accentHover: "hover:bg-blue-400",
    playerBg: "bg-[#07112e]/95 border-blue-900/60",
    chipInactive: "border-white/10 bg-black/25 text-slate-300 hover:border-white/30",
    buttonOutline: "border-white/15 bg-black/25 text-slate-100 hover:border-white/40",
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
    subtleText: "text-slate-500",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600 text-white",
    accentHover: "hover:bg-blue-500",
    playerBg: "bg-white/95 border-slate-200 shadow-lg",
    chipInactive: "border-slate-300 bg-white text-slate-700 hover:border-slate-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500",
  },
};

function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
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
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);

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
  const [accountModalTab, setAccountModalTab] = useState<"settings" | "account" | "privacy" | null>(null);

  const [notifications] = useState<{ id: string; text: string; read: boolean }[]>([]);
  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const [cartItems, setCartItems] = useState<Creation[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);

  const [themeKey, setThemeKey] = useState<ThemeKey>("beat22");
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
  const [watchVideoItem, setWatchVideoItem] = useState<Creation | null>(null);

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

  const showNotice = (msg: string) => {
    setInlineNotice(msg);
    setTimeout(() => setInlineNotice(null), 3000);
  };

  useEffect(() => {
    const handleOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest("[data-dismiss-root]")) {
        setShowNotifModal(false);
        setShowProfileMenu(false);
        setOpenFilter(null);
        setOpenMenuKey(null);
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
      const uid = data.user?.id || null;
      const email = data.user?.email || null;
      setUserId(uid);
      setUserEmail(email);
      if (email) {
        setBuyerEmailInput(email);
        setCollabEmail(email);
      }
    };

    try {
      const savedLikes = localStorage.getItem("kstudio_likes");
      if (savedLikes) setLikedIds(JSON.parse(savedLikes));

      const savedPlays = localStorage.getItem("kstudio_plays");
      if (savedPlays) setPlayCounts(JSON.parse(savedPlays));

      const savedTheme = localStorage.getItem("kstudio_theme") as ThemeKey | null;
      if (savedTheme && THEMES[savedTheme]) setThemeKey(savedTheme);

      const savedCart = localStorage.getItem("kstudio_cart");
      if (savedCart) setCartItems(JSON.parse(savedCart));

      const savedCols = localStorage.getItem("kstudio_saved_collections");
      if (savedCols) setSavedCollections(JSON.parse(savedCols));
    } catch {
      // ignore storage errors
    }

    fetchCreations();
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id || null;
      const email = session?.user?.email || null;
      setUserId(uid);
      setUserEmail(email);
      if (email) {
        setBuyerEmailInput(email);
        setCollabEmail(email);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const cycleTheme = () => {
    const order: ThemeKey[] = ["beat22", "gold", "purple", "white"];
    const next = order[(order.indexOf(themeKey) + 1) % order.length];
    setThemeKey(next);
    localStorage.setItem("kstudio_theme", next);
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
      if (currentTrack && isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      }
      setWatchVideoItem(item);
      setPlayCounts((prev) => {
        const next = { ...prev, [item.id]: (prev[item.id] || 0) + 1 };
        localStorage.setItem("kstudio_plays", JSON.stringify(next));
        return next;
      });
      return;
    }
    playTrack(item);
  };

  const playableTracks = useMemo(
    () =>
      creations.filter(
        (c) => (c.category === "Beat" || c.category === "Sample Pack") && c.file_url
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

    const isAudioMeta = editItem.category === "Beat" || editItem.category === "Sample Pack";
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
      if (
        selectedCategory !== "All" &&
        selectedCategory !== "Favorites" &&
        item.category !== selectedCategory
      )
        return false;

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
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
          if (range === "Under ₹1,000") return item.price < 1000;
          if (range === "₹1,000 - ₹3,000") return item.price >= 1000 && item.price <= 3000;
          if (range === "₹3,000 - ₹5,000") return item.price > 3000 && item.price <= 5000;
          if (range === "₹5,000+") return item.price > 5000;
          return true;
        });

      return (
        matchesSearch &&
        matchesGenre &&
        matchesMood &&
        matchesKey &&
        matchesBpm &&
        matchesPrice
      );
    });

  const filteredCreations = useMemo(() => applyBaseFilters(creations), [
    creations,
    selectedCategory,
    likedIds,
    searchQuery,
    selectedGenres,
    selectedMoods,
    selectedKeys,
    selectedBpms,
    selectedPrices,
  ]);

  const topPicksItems = useMemo(
    () => [...creations].sort((a, b) => Number(b.price) - Number(a.price)),
    [creations]
  );

  const trendingItems = useMemo(
    () => [...creations].sort((a, b) => (playCounts[b.id] || 0) - (playCounts[a.id] || 0)),
    [creations, playCounts]
  );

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

  // Rotate other home playlists relative to the active collection
  const rotatedMorePlaylists = useMemo(() => {
    if (!discoveryView) return [];
    const idx = ALL_COLLECTIONS.findIndex((c) => c.title === discoveryView.title);
    const ordered =
      idx === -1
        ? ALL_COLLECTIONS
        : [...ALL_COLLECTIONS.slice(idx + 1), ...ALL_COLLECTIONS.slice(0, idx)];
    return ordered;
  }, [discoveryView]);

  const showCarouselMode =
    !discoveryView &&
    selectedCategory === "All" &&
    !searchQuery.trim() &&
    activeFilterCount === 0;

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
        await navigator.share({ title: `${title} • K Studio`, url });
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

  const savePaidOrder = async (
    item: Creation,
    amount: number,
    type = "buy"
  ) => {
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
    const shareUrl = `${window.location.origin}/?search=${encodeURIComponent(item.title)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: `Check out "${item.title}" (${item.category}) on K Studio!`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (item: Creation) => {
    if (!requireAuth()) return;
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
    } else {
      showNotice("No downloadable file is available for this item.");
    }
  };

  const getCategoryIcon = (category: string) => {
    if (category === "Beat") return <Music className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Sample Pack") return <Layers className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Lyrics" || category === "Poetry")
      return <Feather className={`h-8 w-8 ${theme.accentText}`} />;
    if (category === "Visualiser") return <Video className={`h-8 w-8 ${theme.accentText}`} />;
    return <ImageIcon className={`h-8 w-8 ${theme.accentText}`} />;
  };

  const renderPreviewIcon = (item: Creation, isPlayingRow: boolean) => {
    if (item.category === "Lyrics" || item.category === "Poetry") {
      return <BookOpen className="h-3.5 w-3.5" />;
    }
    if (item.category === "Cover Art") {
      return <Eye className="h-3.5 w-3.5" />;
    }
    if (isPlayingRow) {
      return <Pause className="h-3.5 w-3.5" />;
    }
    return <Play className="h-3.5 w-3.5 fill-current pl-0.5" />;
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
    const isMenuOpen = openMenuKey === rowKey;

    return (
      <div
        key={rowKey}
        className={`relative flex h-full flex-col justify-between rounded-xl border p-1.5 sm:p-2.5 transition ${theme.cardBg} ${theme.cardBorder}`}
      >
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-0.5 sm:mb-2 sm:gap-1">
            <span className={`truncate rounded-full border border-current/20 px-1.5 py-0.5 text-[7px] font-semibold sm:px-2 sm:text-[10px] ${theme.accentText}`}>
              {item.category}
            </span>
            <div className="flex items-center gap-1 sm:gap-1.5">
              {isOwner && (
                <button
                  onClick={() => openEditModal(item)}
                  title="Edit Upload"
                  className={`${theme.subtleText} transition hover:opacity-80`}
                >
                  <Pencil className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                </button>
              )}
              <button
                onClick={() => toggleLike(item)}
                title={isLiked ? "Remove from Favorites" : "Add to Favorites"}
                className="transition hover:scale-110"
              >
                <Heart
                  className={`h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 ${
                    isLiked
                      ? "fill-rose-500 text-rose-500"
                      : `${theme.subtleText} hover:text-rose-400`
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="relative mb-1.5 overflow-hidden rounded-md bg-black/30 sm:mb-2 sm:rounded-lg">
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

            <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2">
              {isTextCategory ? (
                <button
                  onClick={() => setReadItem(item)}
                  title="Read"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <BookOpen className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              ) : item.category === "Cover Art" ? (
                <button
                  onClick={() => setViewImageItem(item)}
                  title="View"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              ) : item.category === "Visualiser" ? (
                <button
                  onClick={() => openItemPreview(item)}
                  title="Play Video"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:scale-110 hover:bg-black/90 sm:h-9 sm:w-9"
                >
                  <Play className="h-3 w-3 fill-white pl-0.5 sm:h-4 sm:w-4" />
                </button>
              ) : (
                <button
                  onClick={() => playTrack(item)}
                  title={isThisPlaying ? "Pause" : "Play"}
                  className={`flex h-6 w-6 items-center justify-center rounded-full backdrop-blur-sm transition hover:scale-110 sm:h-9 sm:w-9 ${
                    isThisPlaying
                      ? theme.accentBg
                      : "bg-black/70 text-white hover:bg-black/90"
                  }`}
                >
                  {isThisPlaying ? (
                    <Pause className="h-3 w-3 fill-current sm:h-4 sm:w-4" />
                  ) : (
                    <Play className="h-3 w-3 fill-current pl-0.5 sm:h-4 sm:w-4" />
                  )}
                </button>
              )}
            </div>

            {item.bpm && (item.category === "Beat" || item.category === "Sample Pack") && (
              <span className="absolute bottom-1 right-1 inline rounded-full bg-black/75 px-1.5 py-0.5 text-[7px] font-medium text-white backdrop-blur-sm sm:bottom-2 sm:right-2 sm:px-2 sm:text-[10px]">
                {item.bpm} BPM
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-1">
            <h2 className="truncate text-[8px] font-bold leading-tight sm:text-sm">
              {item.title}
            </h2>
            <p className={`shrink-0 text-[8px] font-normal leading-tight sm:text-xs sm:font-medium ${theme.accentText}`}>
              ₹{item.price}
            </p>
          </div>

          {(item.mood || item.key_scale) && (
            <div className="mt-1 flex flex-wrap gap-1">
              {item.mood && (
                <span className={`rounded bg-white/10 px-1.5 py-0.5 text-[8px] ${theme.subtleText}`}>
                  {item.mood}
                </span>
              )}
              {item.key_scale && (
                <span className={`rounded bg-white/10 px-1.5 py-0.5 text-[8px] ${theme.subtleText}`}>
                  {item.key_scale}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-0.5 border-t border-current/10 pt-1.5 sm:mt-2.5 sm:gap-1 sm:pt-2">
          <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
            {item.rights === "Bidding" ? (
              <button
                onClick={() => openOrderModal(item)}
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[7px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${theme.accentBg} ${theme.accentHover}`}
              >
                Bid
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
                onBeforeOpen={() => requireAuth()}
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[7px] font-bold transition sm:px-2.5 sm:py-1 sm:text-[10px] ${theme.accentBg} ${theme.accentHover}`}
                onSuccess={() =>
                  savePaidOrder(item, Number(item.price), `buy_${item.id}`)
                }
              >
                Buy
              </BuyButton>
            )}
            <button
              onClick={() => openCollabModal(item, "collab")}
              title="Collab"
              className={`inline-flex shrink-0 rounded-full border p-0.5 transition sm:p-1.5 ${theme.buttonOutline}`}
            >
              <Handshake className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            </button>
            <button
              onClick={() => addToCart(item)}
              title="Add to Cart"
              className={`inline-flex shrink-0 rounded-full border p-0.5 transition sm:p-1.5 ${theme.buttonOutline}`}
            >
              <ShoppingCart className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            </button>
          </div>

          <div className="relative shrink-0" data-dismiss-root>
            <button
              type="button"
              onClick={() => setOpenMenuKey(isMenuOpen ? null : rowKey)}
              title="More options"
              className={`inline-flex rounded-full border p-0.5 transition sm:p-1 ${theme.buttonOutline}`}
            >
              <MoreVertical className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
            </button>

            {isMenuOpen && (
              <div
                className={`absolute bottom-full right-0 z-50 mb-1.5 w-32 rounded-xl border p-1 shadow-2xl ${theme.dropdownBg}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(item);
                    setOpenMenuKey(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleShare(item);
                    setOpenMenuKey(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
                >
                  {copiedId === item.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  {copiedId === item.id ? "Copied!" : "Share"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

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
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Sparkles className={`h-6 w-6 ${theme.accentText}`} />
            <span>K Studio</span>
          </div>

          <div className={`hidden max-w-sm flex-1 items-center gap-2 rounded-full border px-4 py-2 md:flex ${theme.inputBg}`}>
            <Search className="h-4 w-4 opacity-60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Describe your sound, BPM, mood..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3" data-dismiss-root>
            <button
              onClick={cycleTheme}
              title={`Theme: ${theme.name}`}
              aria-label={`Theme: ${theme.name}`}
              className="flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
            >
              <Palette className={`h-4 w-4 ${theme.accentText}`} />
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
                        <button onClick={() => setShowNotifModal(false)}>
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className={`py-4 text-center text-xs ${theme.subtleText}`}>
                        No new notifications yet.
                      </p>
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
                    className="flex items-center justify-center p-1.5 opacity-85 transition hover:opacity-100"
                  >
                    <User className="h-4 w-4" />
                  </button>

                  {showProfileMenu && (
                    <div
                      className={`absolute right-0 top-10 z-40 w-56 rounded-xl border p-1.5 shadow-2xl ${theme.dropdownBg}`}
                    >
                      <div className="border-b border-current/10 px-3 py-2">
                        <p className="truncate text-xs font-bold">{userEmail}</p>
                        <p className={`text-[10px] ${theme.subtleText}`}>Creator Account</p>
                      </div>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setAccountModalTab("settings");
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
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

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setAccountModalTab("account");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <User className="h-3.5 w-3.5" />
                        Manage Account
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setAccountModalTab("privacy");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-black/15"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        Privacy Policy
                      </button>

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
                <Link
                  href="/login?mode=login"
                  className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold opacity-85 hover:opacity-100"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Log In</span>
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="hidden items-center gap-1 px-2 py-1.5 text-xs font-semibold opacity-85 hover:opacity-100 sm:flex"
                >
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
            Beats, lyrics, poetry, cover art, visualizers, and sample packs—directly from creators with exclusive rights and collaboration options.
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
              onClick={() => setDiscoveryView(null)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${theme.buttonOutline}`}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-1.5 rounded-full border border-current/15 p-1">
              <button
                type="button"
                onClick={() => setCollectionLayout("list")}
                title="Track List"
                className={`rounded-full p-1.5 ${collectionLayout === "list" ? theme.accentBg : ""}`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCollectionLayout("grid")}
                title="Grid View"
                className={`rounded-full p-1.5 ${collectionLayout === "grid" ? theme.accentBg : ""}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 sm:p-6 ${theme.cardBg} ${theme.cardBorder}`}>
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="grid h-36 w-36 shrink-0 grid-cols-2 gap-1 overflow-hidden rounded-xl bg-black/30 p-1 sm:h-44 sm:w-44">
                {collectionItems.slice(0, 4).map((it) =>
                  it.thumbnail_url || it.file_url ? (
                    <img
                      key={it.id}
                      src={it.thumbnail_url || it.file_url || ""}
                      alt={it.title}
                      className="h-full w-full rounded object-cover"
                    />
                  ) : (
                    <div key={it.id} className="flex items-center justify-center rounded bg-black/40">
                      <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
                    </div>
                  )
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}>
                  K Studio Collection
                </span>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">{discoveryView.title}</h1>
                <p className={`mt-2 text-xs sm:text-sm ${theme.subtleText}`}>
                  {collectionItems.length} items • Curated for creators &amp; artists
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSaveCollection(discoveryView.title)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                      savedCollections.includes(discoveryView.title)
                        ? "bg-emerald-500 text-white"
                        : `${theme.accentBg} ${theme.accentHover}`
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {savedCollections.includes(discoveryView.title) ? "Saved" : "Save Collection"}
                  </button>
                  <button
                    type="button"
                    onClick={() => shareCollection(discoveryView.title)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>
                </div>

                <div className="mt-5">
                  <p className={`mb-2 text-[11px] font-bold uppercase tracking-wider ${theme.subtleText}`}>
                    Playlist Style
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PLAYLIST_STYLES.map((style) => {
                      const active = discoveryView.style === style;
                      return (
                        <button
                          key={style}
                          type="button"
                          onClick={() =>
                            setDiscoveryView({ title: discoveryView.title, style })
                          }
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? `${theme.accentBg} border-transparent`
                              : `${theme.buttonOutline}`
                          }`}
                        >
                          {style}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Row */}
          <div className="relative mt-5 flex flex-wrap items-center gap-4" data-dismiss-root>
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
                    {menu.selected.length > 0 && (
                      <span className="rounded-full bg-black/25 px-1.5 text-[10px]">
                        {menu.selected.length}
                      </span>
                    )}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {isOpen && (
                    <div className={`absolute left-0 top-9 z-50 w-60 rounded-xl border p-2.5 shadow-2xl ${theme.dropdownBg}`}>
                      <div className={`mb-2 flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${theme.inputBg}`}>
                        <Search className="h-3.5 w-3.5 opacity-60" />
                        <input
                          type="text"
                          value={filterSearch}
                          onChange={(e) => setFilterSearch(e.target.value)}
                          placeholder={`Search ${menu.label}...`}
                          className="w-full bg-transparent text-xs outline-none"
                        />
                      </div>

                      <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                        {visibleOptions.map((opt) => {
                          const checked = menu.selected.includes(opt);
                          return (
                            <label
                              key={opt}
                              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs hover:bg-black/15"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  toggleFilterOption(opt, menu.selected, menu.setter)
                                }
                                className="h-3.5 w-3.5 rounded accent-blue-500"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {(activeFilterCount > 0 || searchQuery.trim()) && (
              <button
                onClick={clearAllFilters}
                className="ml-auto text-xs font-semibold text-rose-500 hover:underline"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Items + Dynamic Rotated More Playlists */}
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {collectionLayout === "grid" ? (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {collectionItems.map((item) => renderItemCard(item, `col-${discoveryView.title}`))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {collectionItems.map((item, idx) => {
                    const rowKey = `col-list-${discoveryView.title}-${item.id}`;
                    const isMenuOpen = openMenuKey === rowKey;
                    const isPlayingRow = currentTrack?.id === item.id && isPlaying;
                    const details = [
                      item.category,
                      item.bpm ? `${item.bpm} BPM` : null,
                      item.key_scale || null,
                      item.mood || null,
                    ].filter(Boolean);

                    return (
                      <div
                        key={rowKey}
                        className={`relative flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${theme.cardBg} ${theme.cardBorder}`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`w-5 text-xs font-bold ${theme.subtleText}`}>{idx + 1}</span>
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-black/30">
                            {item.thumbnail_url || item.file_url ? (
                              <img
                                src={item.thumbnail_url || item.file_url || ""}
                                alt={item.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                {getCategoryIcon(item.category)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{item.title}</p>
                            <p className={`text-[11px] ${theme.subtleText}`}>{details.join(" • ")}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openItemPreview(item)}
                            title={
                              item.category === "Lyrics" || item.category === "Poetry"
                                ? "Read"
                                : item.category === "Cover Art"
                                ? "View"
                                : isPlayingRow
                                ? "Pause"
                                : "Play"
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border ${theme.buttonOutline}`}
                          >
                            {renderPreviewIcon(item, isPlayingRow)}
                          </button>

                          <span className={`text-xs font-extrabold ${theme.accentText}`}>₹{item.price}</span>
                          {item.rights === "Bidding" ? (
                            <button
                              onClick={() => openOrderModal(item)}
                              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${theme.accentBg}`}
                            >
                              Bid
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
                              onBeforeOpen={() => requireAuth()}
                              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${theme.accentBg}`}
                              onSuccess={() =>
                                savePaidOrder(item, Number(item.price), `buy_${item.id}`)
                              }
                            >
                              Buy
                            </BuyButton>
                          )}

                          <div className="relative" data-dismiss-root>
                            <button
                              type="button"
                              onClick={() => setOpenMenuKey(isMenuOpen ? null : rowKey)}
                              className={`rounded-full border p-1.5 ${theme.buttonOutline}`}
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            {isMenuOpen && (
                              <div
                                className={`absolute bottom-full right-0 z-50 mb-1.5 w-32 rounded-xl border p-1 shadow-2xl ${theme.dropdownBg}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleDownload(item);
                                    setOpenMenuKey(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  Download
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleShare(item);
                                    setOpenMenuKey(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium hover:bg-black/15"
                                >
                                  <Share2 className="h-3.5 w-3.5" />
                                  Share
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
            </div>

            <aside className={`h-fit rounded-2xl border p-4 ${theme.cardBg} ${theme.cardBorder}`}>
              <h2 className="text-sm font-extrabold tracking-tight">More Playlists</h2>
              <p className={`mt-0.5 text-[11px] ${theme.subtleText}`}>
                Rotating from {discoveryView.title}
              </p>

              <div className="mt-3.5 space-y-2.5">
                {rotatedMorePlaylists.map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() =>
                      setDiscoveryView({
                        title: card.title,
                        style: discoveryView.style,
                      })
                    }
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition ${theme.buttonOutline}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{card.title}</p>
                      <p className={`truncate text-[10px] ${theme.subtleText}`}>
                        {card.subtitle}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.accentBg}`}>
                      {creations.length}
                    </span>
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
                      {menu.selected.length > 0 && (
                        <span className="rounded-full bg-black/25 px-1.5 text-[10px]">
                          {menu.selected.length}
                        </span>
                      )}
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {isOpen && (
                      <div className={`absolute left-0 top-9 z-40 w-60 rounded-xl border p-2.5 shadow-2xl ${theme.dropdownBg}`}>
                        <div className={`mb-2 flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 ${theme.inputBg}`}>
                          <Search className="h-3.5 w-3.5 opacity-60" />
                          <input
                            type="text"
                            value={filterSearch}
                            onChange={(e) => setFilterSearch(e.target.value)}
                            placeholder={`Search ${menu.label}...`}
                            className="w-full bg-transparent text-xs outline-none"
                          />
                        </div>

                        <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                          {visibleOptions.map((opt) => {
                            const checked = menu.selected.includes(opt);
                            return (
                              <label
                                key={opt}
                                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs hover:bg-black/15"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    toggleFilterOption(opt, menu.selected, menu.setter)
                                  }
                                  className="h-3.5 w-3.5 rounded accent-blue-500"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {(activeFilterCount > 0 || searchQuery.trim()) && (
                <button
                  onClick={clearAllFilters}
                  className="ml-auto text-xs font-semibold text-rose-500 hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </section>

          <section className="mx-auto max-w-6xl px-2 sm:px-4">
            {loading ? (
              <p className={`text-center text-sm ${theme.subtleText}`}>Loading creations...</p>
            ) : showCarouselMode ? (
              <div className="space-y-2">
                <ItemRowCarousel
                  title="Top Picks"
                  items={topPicksItems}
                  onSeeAll={() => setDiscoveryView({ title: "Top Picks", style: "Curated Mix" })}
                  renderCard={(item) => renderItemCard(item, "top")}
                />
                <ItemRowCarousel
                  title="Trending"
                  items={trendingItems}
                  onSeeAll={() => setDiscoveryView({ title: "Trending", style: "Curated Mix" })}
                  renderCard={(item) => renderItemCard(item, "trend")}
                />
                <ItemRowCarousel
                  title="Recommended for You"
                  items={recommendedItems}
                  onSeeAll={() =>
                    setDiscoveryView({ title: "Recommended for You", style: "Curated Mix" })
                  }
                  renderCard={(item) => renderItemCard(item, "rec")}
                />
                <ItemRowCarousel
                  title="New"
                  items={newItems}
                  onSeeAll={() => setDiscoveryView({ title: "New", style: "Curated Mix" })}
                  renderCard={(item) => renderItemCard(item, "new")}
                />
              </div>
            ) : filteredCreations.length === 0 ? (
              <div className={`rounded-2xl border p-10 text-center ${theme.cardBg} ${theme.cardBorder}`}>
                <p className={theme.subtleText}>
                  {selectedCategory === "Favorites"
                    ? "No favorites yet. Click the heart icon on any item to save it here."
                    : "No creations match your current filters."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5 sm:gap-3 lg:gap-4">
                {filteredCreations.map((item) => renderItemCard(item, "feed"))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Footer */}
      <footer className={`mt-16 border-t ${theme.navBg}`}>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 text-xl font-bold">
                <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
                <span>K Studio</span>
              </div>
              <p className={`mt-3 text-xs leading-relaxed ${theme.subtleText}`}>
                A modern marketplace for original beats, lyrics, poetry, cover art, and visualizers.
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
                <li><button onClick={() => setAccountModalTab("privacy")} className="hover:underline">Privacy Policy</button></li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">Refund Policy</button></li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">Contact Us</button></li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">About Us</button></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Support</h4>
              <ul className={`space-y-2 text-xs ${theme.subtleText}`}>
                <li><Link href="/login?mode=signup" className="hover:underline">Sign Up</Link></li>
                <li><Link href="/login?mode=login" className="hover:underline">Log In</Link></li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      router.push("/upload");
                    }}
                    className="hover:underline"
                  >
                    Start Selling
                  </button>
                </li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">License Guide</button></li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">WhatsApp Support</button></li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">Help Desk</button></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">Explore</h4>
              <ul className={`space-y-2 text-xs ${theme.subtleText}`}>
                <li>
                  <button
                    onClick={() => {
                      setDiscoveryView(null);
                      setSelectedCategory("Beat");
                      setSelectedPrices(["Under ₹1,000"]);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:underline"
                  >
                    WAV under ₹999
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setDiscoveryView(null);
                      setSelectedCategory("Beat");
                      setSelectedPrices(["₹1,000 - ₹3,000"]);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:underline"
                  >
                    WAV + Stems under ₹1,999
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setDiscoveryView(null);
                      setSelectedCategory("Beat");
                      setSelectedPrices(["₹5,000+"]);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:underline"
                  >
                    Exclusive Beats
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setDiscoveryView({ title: "Trending", style: "Curated Mix" });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:underline"
                  >
                    Trending Creations
                  </button>
                </li>
                <li><button onClick={() => setShowHelpModal(true)} className="hover:underline">Creator Blog</button></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider">
                Accepted Payments
              </h4>
              <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
                  UPI
                </span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <CreditCard className="h-3.5 w-3.5 text-sky-400" />
                  VISA
                </span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <CreditCard className="h-3.5 w-3.5 text-rose-400" />
                  MC
                </span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <CreditCard className="h-3.5 w-3.5 text-orange-400" />
                  RuPay
                </span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <QrCode className="h-3.5 w-3.5 text-amber-400" />
                  QR Pay
                </span>
                <span className="flex flex-col items-center justify-center gap-1 rounded-lg border border-current/15 bg-black/15 p-2">
                  <Building2 className="h-3.5 w-3.5 text-indigo-400" />
                  Bank
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-current/10 pt-6 sm:flex-row">
            <p className={`text-xs ${theme.subtleText}`}>
              © 2026 K Studio. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Profile Account / Settings / Privacy Modal */}
      {accountModalTab && (
        <div
          onClick={() => setAccountModalTab(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border p-6 ${theme.dropdownBg}`}
          >
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <h3 className="text-lg font-bold">
                {accountModalTab === "settings"
                  ? "Settings"
                  : accountModalTab === "account"
                  ? "Manage Account"
                  : "Privacy Policy"}
              </h3>
              <button onClick={() => setAccountModalTab(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {accountModalTab === "settings" && (
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                  <p className="font-bold">Playback Mode</p>
                  <p className={`mt-1 text-xs ${theme.subtleText}`}>
                    Active mode: {playMode === "order" ? "In Order" : playMode === "repeat" ? "Loop Track" : "Shuffle"}
                  </p>
                </div>
              </div>
            )}

            {accountModalTab === "account" && (
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                  <p className={`text-xs ${theme.subtleText}`}>Signed in as</p>
                  <p className="mt-0.5 font-bold">{userEmail || "Guest"}</p>
                </div>
                {userEmail && (
                  <button
                    onClick={() => {
                      setAccountModalTab(null);
                      handleLogout();
                    }}
                    className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white"
                  >
                    Logout
                  </button>
                )}
              </div>
            )}

            {accountModalTab === "privacy" && (
              <div className={`mt-4 space-y-2.5 text-xs leading-relaxed ${theme.subtleText}`}>
                <p>
                  K Studio uses your email and authentication session strictly to manage creator uploads, licensing orders, collaborations, and favorites.
                </p>
                <p>
                  Local preferences such as theme selection, cart items, and playlists are stored on your device.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Help Center Modal */}
      {showHelpModal && (
        <div
          onClick={() => setShowHelpModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border p-6 ${theme.dropdownBg}`}
          >
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <h3 className="text-lg font-bold">Help &amp; Support</h3>
              <button onClick={() => setShowHelpModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                <p className="font-bold">How do licenses work?</p>
                <p className={`mt-1 text-xs ${theme.subtleText}`}>
                  Click Buy on any creation to compare WAV, WAV + Stems, and Exclusive rights before checkout.
                </p>
              </div>
              <div className="rounded-xl border border-current/10 bg-black/15 p-3">
                <p className="font-bold">How do collaborations work?</p>
                <p className={`mt-1 text-xs ${theme.subtleText}`}>
                  Click Collab on any card to send a collaboration request or pitch your demo file directly.
                </p>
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
            className="block h-1 w-full cursor-pointer accent-blue-500"
          />

          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-black/30">
                {currentTrack.thumbnail_url ? (
                  <img
                    src={currentTrack.thumbnail_url}
                    alt={currentTrack.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Music className={`h-5 w-5 ${theme.accentText}`} />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{currentTrack.title}</p>
                <p className={`text-[11px] ${theme.subtleText}`}>
                  {currentTrack.bpm ? `${currentTrack.bpm} BPM • ` : ""}
                  ▶ {playCounts[currentTrack.id] || 1} plays
                </p>
              </div>
              <button onClick={() => toggleLike(currentTrack)} className="hidden sm:block">
                <Heart
                  className={`h-4 w-4 ${
                    likedIds.includes(currentTrack.id)
                      ? "fill-rose-500 text-rose-500"
                      : theme.subtleText
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={cyclePlayMode}
                className={`rounded-lg border p-1.5 text-xs ${theme.buttonOutline}`}
              >
                {playMode === "order" && <ListOrdered className="h-4 w-4" />}
                {playMode === "repeat" && <Repeat className={`h-4 w-4 ${theme.accentText}`} />}
                {playMode === "shuffle" && <Shuffle className={`h-4 w-4 ${theme.accentText}`} />}
              </button>

              <button onClick={playPrev} title="Previous">
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                onClick={() => playTrack(currentTrack)}
                className={`flex h-10 w-10 items-center justify-center rounded-full shadow-lg ${theme.accentBg} ${theme.accentHover}`}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 pl-0.5" />}
              </button>

              <button onClick={playNext} title="Next">
                <SkipForward className="h-4 w-4" />
              </button>

              <span className={`hidden text-xs md:inline ${theme.subtleText}`}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 lg:flex">
                <button onClick={toggleMute}>
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="h-1 w-20 cursor-pointer accent-blue-500"
                />
              </div>
              <button
                onClick={() => openOrderModal(currentTrack)}
                className={`rounded-full px-4 py-2 text-xs font-extrabold ${theme.accentBg}`}
              >
                ₹{currentTrack.price}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Cart Modal */}
      {showCartModal && (
        <div
          onClick={() => setShowCartModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-6 ${theme.dropdownBg}`}
          >
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <div>
                <h3 className="text-lg font-bold">Your Cart ({cartItems.length})</h3>
                <p className={`text-xs ${theme.subtleText}`}>
                  Review your selected items before checkout
                </p>
              </div>
              <button onClick={() => setShowCartModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {cartItems.length === 0 ? (
                <p className={`py-6 text-center text-sm ${theme.subtleText}`}>
                  Your cart is currently empty.
                </p>
              ) : (
                cartItems.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-3 rounded-xl border border-current/10 bg-black/15 p-3"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/30">
                      {it.thumbnail_url || it.category === "Cover Art" ? (
                        <img
                          src={it.thumbnail_url || it.file_url || ""}
                          alt={it.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          {getCategoryIcon(it.category)}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{it.title}</p>
                      <p className={`text-[11px] ${theme.subtleText}`}>
                        {it.category} • {it.rights}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`text-sm font-extrabold ${theme.accentText}`}>
                        ₹{it.price.toLocaleString("en-IN")}
                      </span>
                      <button
                        onClick={() => removeFromCart(it.id)}
                        title="Remove from Cart"
                        className="text-rose-500 transition hover:opacity-75"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="mt-5 space-y-2 border-t border-current/10 pt-4">
                <div className="flex justify-between pt-1 text-base font-extrabold">
                  <span>Total</span>
                  <span className={theme.accentText}>₹{cartTotal.toLocaleString("en-IN")}</span>
                </div>
                <button
                  onClick={() => {
                    const first = cartItems[0];
                    setShowCartModal(false);
                    openOrderModal(first);
                  }}
                  className={`mt-2 w-full rounded-xl py-3 text-sm font-bold ${theme.accentBg} ${theme.accentHover}`}
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Buy / License + Multi-Payment & QR Code Modal */}
      {activeItem && activeChosenTier && (
        <div
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 p-5">
              <div>
                <h3 className="text-base font-extrabold uppercase">{activeItem.title}</h3>
                <p className="text-xs text-amber-400">{activeItem.category}</p>
              </div>
              <button onClick={() => setActiveItem(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {checkoutStep === "license" ? (
              <div className="p-5 sm:p-6">
                <p className="mb-3 text-sm font-semibold">Choose your license</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {activeTiers.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={`relative rounded-xl border p-4 text-left ${
                        selectedTier === tier.id
                          ? "border-amber-400 bg-amber-500/20"
                          : "border-zinc-800 bg-zinc-900"
                      }`}
                    >
                      {tier.badge && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-black">
                          ★ {tier.badge}
                        </span>
                      )}
                      <p className="text-xs font-semibold">{tier.name}</p>
                      <p className="mt-2 text-lg font-extrabold">₹{tier.price.toLocaleString("en-IN")}</p>
                      <p className="mt-1 text-[11px] text-zinc-400">{tier.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="mt-5 grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center sm:grid-cols-3">
                  <div>
                    <Disc3 className="mx-auto mb-1 h-5 w-5 text-zinc-400" />
                    <p className="text-xs font-bold">{activeChosenTier.fileFormat}</p>
                  </div>
                  <div>
                    <Radio className="mx-auto mb-1 h-5 w-5 text-amber-400" />
                    <p className="text-xs font-bold">{activeChosenTier.usageRights}</p>
                  </div>
                  <div>
                    <Mic className="mx-auto mb-1 h-5 w-5 text-zinc-400" />
                    <p className="text-xs font-bold">{activeChosenTier.masterRecordings}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
                  <p className="text-xl font-extrabold text-amber-400">
                    ₹{activeChosenTier.price.toLocaleString("en-IN")}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(activeItem)}
                      className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => setCheckoutStep("payment")}
                      className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold text-zinc-950"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4 p-6">
                <button
                  type="button"
                  onClick={() => setCheckoutStep("license")}
                  className="text-xs font-semibold text-amber-400 hover:underline"
                >
                  ← Back to License Selection
                </button>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-400">
                    Your Email (for license &amp; file delivery)
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmailInput}
                    onChange={(e) => setBuyerEmailInput(e.target.value)}
                    placeholder="buyer@example.com"
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-400">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    {(["qr", "upi", "card", "netbanking"] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`rounded-xl border py-2.5 font-bold uppercase transition ${
                          paymentMethod === m
                            ? "border-amber-400 bg-amber-400/20 text-amber-300"
                            : "border-zinc-700 bg-zinc-900 text-zinc-300"
                        }`}
                      >
                        {m === "qr" ? "QR Code" : m === "upi" ? "UPI ID" : m === "card" ? "Card" : "Bank"}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMethod === "qr" && (
                  <div className="rounded-xl border border-zinc-800 bg-white p-4 text-center text-zinc-900">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                        `upi://pay?pa=kstudio@upi&pn=K%20Studio&am=${activeChosenTier.price}&cu=INR`
                      )}`}
                      alt="UPI QR Code"
                      className="mx-auto h-36 w-36 rounded-lg"
                    />
                    <p className="mt-2 text-xs font-bold">Scan with GPay, PhonePe, or Paytm</p>
                  </div>
                )}

                {paymentMethod === "upi" && (
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter your UPI ID (e.g., yourname@upi)"
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                  />
                )}

                {orderError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">
                    {orderError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300"
                >
                  {submittingOrder
                    ? "Processing..."
                    : `Confirm Order (₹${activeChosenTier.price.toLocaleString("en-IN")})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Collab & Pitch Modal */}
      {collabItem && (
        <div
          onClick={() => setCollabItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Connect: {collabItem.title}</h3>
              <button onClick={() => setCollabItem(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-zinc-900 p-1">
              <button
                onClick={() => setCollabMode("collab")}
                className={`rounded-lg py-2 text-xs font-bold ${
                  collabMode === "collab" ? "bg-amber-400 text-zinc-950" : "text-zinc-400"
                }`}
              >
                Ask for Collab
              </button>
              <button
                onClick={() => setCollabMode("pitch")}
                className={`rounded-lg py-2 text-xs font-bold ${
                  collabMode === "pitch" ? "bg-amber-400 text-zinc-950" : "text-zinc-400"
                }`}
              >
                Pitch
              </button>
            </div>

            <form onSubmit={handleCollabSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={collabName}
                onChange={(e) => setCollabName(e.target.value)}
                placeholder="Your Artist Name"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                value={collabEmail}
                onChange={(e) => setCollabEmail(e.target.value)}
                placeholder="artist@example.com"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm"
              />
              {collabMode === "pitch" && (
                <div className="rounded-xl border-2 border-dashed border-zinc-700 p-4 text-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400/20 px-4 py-2 text-xs font-bold text-amber-300">
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{pitchFileName ? "Change File" : "Upload Composed File"}</span>
                    <input type="file" onChange={handlePitchFileChange} className="hidden" />
                  </label>
                  {pitchFileName && (
                    <div className="mt-3 text-left text-[11px]">
                      <div className="mb-1 flex justify-between">
                        <span className="truncate">{pitchFileName}</span>
                        <span>
                          {pitchFileProgress === 100 && !pitchFileUploading ? (
                            <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            `${pitchFileProgress}%`
                          )}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-zinc-800">
                        <div className="h-full rounded bg-amber-400" style={{ width: `${pitchFileProgress}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              )}
              <textarea
                rows={4}
                required
                value={collabMessage}
                onChange={(e) => setCollabMessage(e.target.value)}
                placeholder="Description or message..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm"
              />

              {collabError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">
                  {collabError}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingCollab || pitchFileUploading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950"
              >
                <Send className="h-4 w-4" />
                {collabMode === "collab" ? "Send Collab Request" : "Send Pitch"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Readers & Viewers */}
      {readItem && (
        <div className={`fixed inset-0 z-50 flex flex-col ${theme.bg}`}>
          <div className={`flex items-center justify-between border-b px-6 py-4 ${theme.navBg}`}>
            <div>
              <h2 className="text-xl font-extrabold sm:text-2xl">{readItem.title}</h2>
              <p className={`text-xs font-semibold ${theme.accentText}`}>{readItem.category}</p>
            </div>
            <button
              onClick={() => setReadItem(null)}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${theme.buttonOutline}`}
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-12">
            <div className="mx-auto max-w-3xl whitespace-pre-wrap text-base leading-relaxed sm:text-lg">
              {readItem.lyrics_text || "No preview text available."}
            </div>
          </div>
        </div>
      )}

      {viewImageItem && (
        <div
          onClick={() => setViewImageItem(null)}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between border-b border-white/10 px-6 py-4 text-white"
          >
            <h2 className="text-lg font-extrabold">{viewImageItem.title}</h2>
            <button
              onClick={() => setViewImageItem(null)}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10"
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center p-6">
            {viewImageItem.file_url && (
              <img
                src={viewImageItem.file_url}
                alt={viewImageItem.title}
                className="max-h-[82vh] max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}
          </div>
        </div>
      )}

      {watchVideoItem && (
        <div
          onClick={() => setWatchVideoItem(null)}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between border-b border-white/10 px-6 py-4 text-white"
          >
            <h2 className="text-lg font-extrabold">{watchVideoItem.title}</h2>
            <button
              onClick={() => setWatchVideoItem(null)}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10"
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
            {watchVideoItem.file_url && (
              <video
                src={watchVideoItem.file_url}
                controls
                autoPlay
                className="max-h-[82vh] max-w-full rounded-xl bg-black shadow-2xl"
              />
            )}
          </div>
        </div>
      )}

      {/* Edit Upload Modal */}
      {editItem && (
        <div
          onClick={() => setEditItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-2xl ${theme.dropdownBg}`}
          >
            <div className="flex items-center justify-between border-b border-current/10 pb-3">
              <div>
                <h3 className="text-lg font-bold">Edit {editItem.category}</h3>
                <p className={`text-xs ${theme.subtleText}`}>Update your upload details</p>
              </div>
              <button onClick={() => setEditItem(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                />
              </div>

              {editItem.category !== "Cover Art" && (
                <div className="rounded-xl border-2 border-dashed border-current/20 p-4 text-center">
                  {editThumbUrl && (
                    <img
                      src={editThumbUrl}
                      alt="Current Cover Art"
                      className="mx-auto mb-3 aspect-square h-24 w-24 rounded-lg object-cover"
                    />
                  )}
                  <label className={`mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}>
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>{editThumbUrl ? "Replace Cover Art" : "Upload Cover Art"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditThumbChange}
                      className="hidden"
                    />
                  </label>
                  {editThumbName && (
                    <p className="mt-2 text-xs">
                      {editThumbUploading ? `${editThumbProgress}%` : editThumbName}
                    </p>
                  )}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Price (₹ INR)</label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Licensing Rights</label>
                  <select
                    value={editRights}
                    onChange={(e) => setEditRights(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                  >
                    <option value="Exclusive" className="text-black">Exclusive</option>
                    <option value="Non-Exclusive" className="text-black">Non-Exclusive</option>
                    <option value="Bidding" className="text-black">Bidding</option>
                  </select>
                </div>
              </div>

              {editError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400">
                  {editError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-4">
                <button
                  type="button"
                  onClick={() => handleDeleteCreation(editItem.id, editItem.title)}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditItem(null)}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit || editThumbUploading}
                    className={`rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50 ${theme.accentBg} ${theme.accentHover}`}
                  >
                    {editThumbUploading ? "Uploading..." : savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}