"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon,
  Music,
  Upload,
  FileArchive,
  X,
  Tag,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  BEAT_TYPES,
  GENRES,
  INSTRUMENTS,
  MOODS,
  MUSICAL_KEYS,
} from "@/lib/musicOptions";

type ThemeKey = "pink" | "emerald" | "gold" | "purple" | "white";

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    navBg: string;
    cardBg: string;
    border: string;
    inputBg: string;
    accentBg: string;
    accentText: string;
    subtleText: string;
    buttonOutline: string;
  }
> = {
  pink: {
    bg: "bg-[#170713] text-pink-50",
    navBg: "bg-[#220a1c]/95 border-pink-900/60",
    cardBg: "bg-[#2b0e24]",
    border: "border-pink-900/50",
    inputBg: "bg-black/35 border-pink-900/60 text-pink-50 placeholder:text-pink-200/50",
    accentBg: "bg-pink-500 text-white hover:bg-pink-400",
    accentText: "text-pink-400",
    subtleText: "text-pink-200/75",
    buttonOutline: "border-pink-800/70 bg-black/25 text-pink-100 hover:border-pink-400",
  },
  emerald: {
    bg: "bg-[#051612] text-emerald-50",
    navBg: "bg-[#08211b]/95 border-emerald-900/60",
    cardBg: "bg-[#0d2d25]",
    border: "border-emerald-900/50",
    inputBg: "bg-black/35 border-emerald-900/60 text-emerald-50 placeholder:text-emerald-200/50",
    accentBg: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
    accentText: "text-emerald-400",
    subtleText: "text-emerald-200/75",
    buttonOutline: "border-emerald-800/70 bg-black/25 text-emerald-100 hover:border-emerald-400",
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    navBg: "bg-zinc-950/95 border-zinc-800",
    cardBg: "bg-zinc-900",
    border: "border-zinc-800",
    inputBg: "bg-black/35 border-zinc-800 text-zinc-100 placeholder:text-zinc-500",
    accentBg: "bg-amber-400 text-zinc-950 hover:bg-amber-300",
    accentText: "text-amber-400",
    subtleText: "text-zinc-400",
    buttonOutline: "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500",
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    navBg: "bg-[#140a24]/95 border-purple-900/50",
    cardBg: "bg-[#1a0e30]",
    border: "border-purple-900/50",
    inputBg: "bg-black/35 border-purple-900/60 text-purple-50 placeholder:text-purple-300/50",
    accentBg: "bg-purple-500 text-white hover:bg-purple-400",
    accentText: "text-purple-400",
    subtleText: "text-purple-200/70",
    buttonOutline: "border-purple-800/70 bg-black/25 text-purple-100 hover:border-purple-400",
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    navBg: "bg-white/95 border-slate-200",
    cardBg: "bg-white",
    border: "border-slate-200 shadow-sm",
    inputBg: "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500",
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

const CATEGORIES = [
  "Beat",
  "Lyrics",
  "Poetry",
  "Cover Art",
  "Visualiser",
  "Sample Pack",
];

const KEYS = MUSICAL_KEYS;
const PUBLISHING_OPTIONS = ["0%", "25%", "50%", "75%", "100%"];
const MASTER_OPTIONS = [
  "1,000 Copies",
  "5,000 Copies",
  "10,000 Copies",
  "50,000 Streams",
  "Unlimited",
];
const LICENSE_PERIODS = ["6 Months", "1 Year", "2 Years", "5 Years", "Lifetime"];

export default function UploadPage() {
  const router = useRouter();
  const [themeKey, setThemeKey] = useState<ThemeKey>("pink");
  const theme = THEMES[themeKey];

  useEffect(() => {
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
  }, []);

  const [category, setCategory] = useState("Beat");
  const [step, setStep] = useState(1);
  const [publishing, setPublishing] = useState(false);

  // Common metadata
  const [title, setTitle] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [publishingRights, setPublishingRights] = useState("50%");
  const [licensePeriod, setLicensePeriod] = useState("1 Year");
  const [price, setPrice] = useState("1999");
  const [rights, setRights] = useState("Exclusive");
  const [lyricsText, setLyricsText] = useState("");
  const [isRoyaltyFree, setIsRoyaltyFree] = useState(false);
  const [agreeOriginal, setAgreeOriginal] = useState(false);

  // Beat metadata
  const [beatType, setBeatType] = useState("");
  const [genre, setGenre] = useState("");
  const [instruments, setInstruments] = useState("");
  const [mood, setMood] = useState("");
  const [bpm, setBpm] = useState("");
  const [keyScale, setKeyScale] = useState("");

  // Beat pricing tiers
  const [freeMp3, setFreeMp3] = useState(false);
  const [enableMp3, setEnableMp3] = useState(true);
  const [mp3Price, setMp3Price] = useState("499");
  const [enableWav, setEnableWav] = useState(true);
  const [wavPrice, setWavPrice] = useState("999");
  const [enableStems, setEnableStems] = useState(true);
  const [stemsPrice, setStemsPrice] = useState("1999");
  const [masterRecordings, setMasterRecordings] = useState("50,000 Streams");
  const [enableExclusive, setEnableExclusive] = useState(true);
  const [exclusivePrice, setExclusivePrice] = useState("4999");
  const [negotiable, setNegotiable] = useState(false);

  // File upload states
  const [mainFileUrl, setMainFileUrl] = useState<string | null>(null);
  const [mainFileName, setMainFileName] = useState<string | null>(null);
  const [mainProgress, setMainProgress] = useState(0);
  const [mainUploading, setMainUploading] = useState(false);

  const [mp3Url, setMp3Url] = useState<string | null>(null);
  const [mp3Name, setMp3Name] = useState<string | null>(null);
  const [mp3Progress, setMp3Progress] = useState(0);
  const [mp3Uploading, setMp3Uploading] = useState(false);

  const [wavUrl, setWavUrl] = useState<string | null>(null);
  const [wavName, setWavName] = useState<string | null>(null);
  const [wavProgress, setWavProgress] = useState(0);
  const [wavUploading, setWavUploading] = useState(false);

  const [stemsUrl, setStemsUrl] = useState<string | null>(null);
  const [stemsName, setStemsName] = useState<string | null>(null);
  const [stemsProgress, setStemsProgress] = useState(0);
  const [stemsUploading, setStemsUploading] = useState(false);

  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [thumbName, setThumbName] = useState<string | null>(null);
  const [thumbProgress, setThumbProgress] = useState(0);
  const [thumbUploading, setThumbUploading] = useState(false);

  const addTag = () => {
    const clean = tagInput.trim().replace(/,$/, "");
    if (clean && !tags.includes(clean) && tags.length < 15) {
      setTags([...tags, clean]);
    }
    setTagInput("");
  };

  const uploadToSupabase = (
    file: File,
    prefix: string,
    onProgress: (pct: number) => void
  ): Promise<string> => {
    return new Promise(async (resolve, reject) => {
      try {
        const res = await fetch("/api/r2-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type || "application/octet-stream",
            prefix,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not get upload URL");

        const xhr = new XMLHttpRequest();
        xhr.open("PUT", data.uploadUrl, true);
        xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            onProgress(100);
            resolve(data.publicUrl);
          } else {
            reject(new Error(`R2 upload failed (${xhr.status})`));
          }
        };

        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.send(file);
      } catch (err) {
        reject(err);
      }
    });
  };

  const checkSquareImage = (file: File) =>
    new Promise<boolean>((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const ok = img.naturalWidth === img.naturalHeight;
        URL.revokeObjectURL(url);
        resolve(ok);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    prefix: string,
    setUrl: (u: string | null) => void,
    setName: (n: string | null) => void,
    setProg: (p: number) => void,
    setBusy: (b: boolean) => void,
    requireSquare = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (requireSquare) {
      const ok = await checkSquareImage(file);
      if (!ok) {
        alert("Cover Art must be a 1:1 square image (e.g., 1080×1080).");
        e.target.value = "";
        return;
      }
    }

    setName(file.name);
    setProg(0);
    setBusy(true);
    try {
      const url = await uploadToSupabase(file, prefix, setProg);
      setUrl(url);
    } catch (err: unknown) {
      alert("Upload error: " + (err instanceof Error ? err.message : "Unknown error"));
      setName(null);
      setProg(0);
    } finally {
      setBusy(false);
    }
  };

  const anyUploading =
    mainUploading || mp3Uploading || wavUploading || stemsUploading || thumbUploading;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("Please enter a title.");
      return;
    }
    if (!agreeOriginal) {
      alert("Please confirm that this is your original work before publishing.");
      return;
    }
    if (anyUploading) {
      alert("Please wait for files to finish uploading.");
      return;
    }

    setPublishing(true);

    const isBeat = category === "Beat";
    const displayPrice = isBeat
      ? Number(
          enableMp3 ? mp3Price : enableWav ? wavPrice : enableStems ? stemsPrice : exclusivePrice
        ) || 0
      : Number(price) || 0;

    const payload = {
      title: title.trim(),
      category,
      price: isRoyaltyFree ? 0 : displayPrice,
      rights: isBeat ? (enableExclusive ? "Exclusive" : "Non-Exclusive") : rights,
      bpm: (isBeat || category === "Sample Pack") && bpm ? Number(bpm) : null,
      key_scale: isBeat || category === "Sample Pack" ? keyScale || null : null,
      mood: isBeat || category === "Sample Pack" ? mood || null : null,
      lyrics_text:
        category === "Lyrics" || category === "Poetry" ? lyricsText.trim() || null : null,
      file_url: isBeat ? mp3Url || wavUrl : mainFileUrl,
      thumbnail_url: category === "Cover Art" ? null : thumbUrl,
      tags: tags.join(", ") || null,
      publishing_rights: publishingRights,
      license_period: licensePeriod,
      beat_type: isBeat ? beatType || null : null,
      genre: isBeat ? genre || null : null,
      instruments: isBeat ? instruments || null : null,
      mp3_url: isBeat ? mp3Url : null,
      wav_url: isBeat ? wavUrl : null,
      stems_url: isBeat ? stemsUrl : null,
      free_mp3: isBeat ? freeMp3 || isRoyaltyFree : false,
      mp3_price: isBeat && enableMp3 ? Number(mp3Price) || 0 : null,
      wav_price: isBeat && enableWav ? Number(wavPrice) || 0 : null,
      stems_price: isBeat && enableStems ? Number(stemsPrice) || 0 : null,
      exclusive_price: isBeat && enableExclusive ? Number(exclusivePrice) || 0 : null,
      master_recordings: isBeat ? masterRecordings : null,
      negotiable: isBeat ? negotiable : false,
      is_royalty_free: isRoyaltyFree,
    };

    const { error } = await supabase.from("creations").insert([payload]);
    setPublishing(false);

    if (error) {
      alert("Publish error: " + error.message);
    } else {
      alert(`"${title}" published successfully!`);
      router.push("/");
    }
  };

  const renderProgress = (name: string | null, prog: number, busy: boolean) =>
    name && (
      <div className="mt-2.5 text-left text-[11px]">
        <div className="mb-1 flex justify-between gap-2">
          <span className="truncate">{name}</span>
          <span className={`shrink-0 font-bold ${theme.accentText}`}>
            {prog === 100 && !busy ? (
              <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-500" />
            ) : (
              `${prog}%`
            )}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-current/15">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${prog}%` }} />
        </div>
      </div>
    );

  const renderDeclarationBox = () => (
    <div className={`space-y-3 rounded-2xl border p-4 ${theme.border} bg-black/15`}>
      <label className="flex cursor-pointer items-start gap-3 text-xs sm:text-sm">
        <input
          type="checkbox"
          checked={isRoyaltyFree}
          onChange={(e) => setIsRoyaltyFree(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-current"
        />
        <span>
          <span className="font-semibold">Royalty-Free release</span>{" "}
          <span className={theme.subtleText}>
            (Optional — check only if you want to offer this creation as royalty-free)
          </span>
        </span>
      </label>

      <label className="flex cursor-pointer items-start gap-3 text-xs sm:text-sm">
        <input
          type="checkbox"
          required
          checked={agreeOriginal}
          onChange={(e) => setAgreeOriginal(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-current"
        />
        <span>
          <span className="font-semibold">Original work confirmation (Required)</span>{" "}
          <span className={theme.subtleText}>
            — I confirm this is my original creation and does not infringe copyrights, samples, or
            third-party rights.
          </span>
        </span>
      </label>
    </div>
  );

  return (
    <main className={`min-h-screen pb-16 transition-colors duration-300 ${theme.bg}`}>
      {/* Top Bar */}
      <nav className={`sticky top-0 z-20 border-b backdrop-blur ${theme.navBg}`}>
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5">
          <Link
            href="/"
            className={`flex items-center gap-2 text-sm font-semibold hover:opacity-80 ${theme.subtleText}`}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Studio
          </Link>
          <div className="flex items-center gap-1.5 text-base font-bold">
            <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
            <span>Publish Creation</span>
          </div>
          <Link
            href="/"
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
          >
            Cancel
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl px-4 pt-6">
        {/* Category Switcher */}
        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setStep(1);
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === cat
                  ? theme.accentBg
                  : `border ${theme.cardBg} ${theme.border} hover:opacity-80`
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Clean Top Progress Bar (only for Beat 3-step studio flow) */}
        {category === "Beat" && (
          <div
            className={`mb-6 grid grid-cols-3 gap-2 rounded-2xl border p-2 ${theme.cardBg} ${theme.border}`}
          >
            {[
              { id: 1, label: "1. Track Details" },
              { id: 2, label: "2. Studio Files" },
              { id: 3, label: "3. Pricing & Rights" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`rounded-xl py-2.5 text-xs font-bold transition ${
                  step === s.id
                    ? theme.accentBg
                    : step > s.id
                    ? "bg-emerald-500/15 text-emerald-500"
                    : `${theme.subtleText} hover:bg-current/5`
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handlePublish}
          className={`rounded-2xl border p-5 sm:p-7 ${theme.cardBg} ${theme.border}`}
        >
          {/* BEAT FLOW */}
          {category === "Beat" ? (
            <>
              {/* STEP 1: Track Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold">Track Details</h2>

                  <div>
                    <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                      Beat Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Midnight Drill"
                      className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none ${theme.inputBg}`}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Beat Type
                      </label>
                      <select
                        value={beatType}
                        onChange={(e) => setBeatType(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      >
                        <option value="" className="text-black">
                          Select Beat Type
                        </option>
                        {BEAT_TYPES.map((b) => (
                          <option key={b} value={b} className="text-black">
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Genre
                      </label>
                      <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      >
                        <option value="" className="text-black">
                          Select Genre
                        </option>
                        {GENRES.map((g) => (
                          <option key={g} value={g} className="text-black">
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Instruments
                      </label>
                      <select
                        value={instruments}
                        onChange={(e) => setInstruments(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      >
                        <option value="" className="text-black">
                          Select Main Instrument
                        </option>
                        {INSTRUMENTS.map((i) => (
                          <option key={i} value={i} className="text-black">
                            {i}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Mood
                      </label>
                      <select
                        value={mood}
                        onChange={(e) => setMood(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      >
                        <option value="" className="text-black">
                          Select Mood
                        </option>
                        {MOODS.map((m) => (
                          <option key={m} value={m} className="text-black">
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Tempo (BPM)
                      </label>
                      <input
                        type="number"
                        value={bpm}
                        onChange={(e) => setBpm(e.target.value)}
                        placeholder="e.g., 140"
                        className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      />
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                        Key / Scale
                      </label>
                      <select
                        value={keyScale}
                        onChange={(e) => setKeyScale(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      >
                        <option value="" className="text-black">
                          Select Key
                        </option>
                        {KEYS.map((k) => (
                          <option key={k} value={k} className="text-black">
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold ${theme.subtleText}`}
                    >
                      <Tag className={`h-3.5 w-3.5 ${theme.accentText}`} />
                      Add Tags (press Enter)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                        placeholder="e.g., dark, drill, uk, hard"
                        className={`flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none ${theme.inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={addTag}
                        className={`rounded-xl border px-4 text-xs font-bold ${theme.buttonOutline}`}
                      >
                        Add
                      </button>
                    </div>
                    {tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {tags.map((t) => (
                          <span
                            key={t}
                            className={`flex items-center gap-1 rounded-full border border-current/20 bg-current/10 px-2.5 py-1 text-xs font-semibold ${theme.accentText}`}
                          >
                            #{t}
                            <button
                              type="button"
                              onClick={() => setTags(tags.filter((x) => x !== t))}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className={`flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-bold ${theme.accentBg}`}
                    >
                      Next: Studio Files <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Studio Files */}
              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold">Studio Files</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-5 text-center">
                      <Music className={`mx-auto mb-2 h-7 w-7 ${theme.accentText}`} />
                      <p className="text-xs font-bold">Tagged MP3 File *</p>
                      <p className={`mt-0.5 text-[11px] ${theme.subtleText}`}>
                        Preview stream (.mp3)
                      </p>
                      <label
                        className={`mt-3 inline-block cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
                      >
                        Choose MP3
                        <input
                          type="file"
                          accept="audio/mpeg,.mp3"
                          className="hidden"
                          onChange={(e) =>
                            handleFile(
                              e,
                              "mp3",
                              setMp3Url,
                              setMp3Name,
                              setMp3Progress,
                              setMp3Uploading
                            )
                          }
                        />
                      </label>
                      {renderProgress(mp3Name, mp3Progress, mp3Uploading)}
                    </div>

                    <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-5 text-center">
                      <ImageIcon className={`mx-auto mb-2 h-7 w-7 ${theme.accentText}`} />
                      <p className="text-xs font-bold">Cover Art (1:1 Square)</p>
                      <p className={`mt-0.5 text-[11px] ${theme.subtleText}`}>PNG, JPG, WEBP</p>
                      <label
                        className={`mt-3 inline-block cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
                      >
                        Choose Cover Art
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFile(
                              e,
                              "thumb",
                              setThumbUrl,
                              setThumbName,
                              setThumbProgress,
                              setThumbUploading,
                              true
                            )
                          }
                        />
                      </label>
                      {renderProgress(thumbName, thumbProgress, thumbUploading)}
                    </div>

                    <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-5 text-center">
                      <Music className="mx-auto mb-2 h-7 w-7 text-emerald-500" />
                      <p className="text-xs font-bold">Untagged WAV File</p>
                      <p className={`mt-0.5 text-[11px] ${theme.subtleText}`}>
                        Master quality (.wav)
                      </p>
                      <label
                        className={`mt-3 inline-block cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
                      >
                        Choose WAV
                        <input
                          type="file"
                          accept="audio/wav,.wav"
                          className="hidden"
                          onChange={(e) =>
                            handleFile(
                              e,
                              "wav",
                              setWavUrl,
                              setWavName,
                              setWavProgress,
                              setWavUploading
                            )
                          }
                        />
                      </label>
                      {renderProgress(wavName, wavProgress, wavUploading)}
                    </div>

                    <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-5 text-center">
                      <FileArchive className="mx-auto mb-2 h-7 w-7 text-purple-400" />
                      <p className="text-xs font-bold">STEM Files</p>
                      <p className={`mt-0.5 text-[11px] ${theme.subtleText}`}>
                        .zip or .rar format
                      </p>
                      <label
                        className={`mt-3 inline-block cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
                      >
                        Choose STEMS
                        <input
                          type="file"
                          accept=".zip,.rar"
                          className="hidden"
                          onChange={(e) =>
                            handleFile(
                              e,
                              "stems",
                              setStemsUrl,
                              setStemsName,
                              setStemsProgress,
                              setStemsUploading
                            )
                          }
                        />
                      </label>
                      {renderProgress(stemsName, stemsProgress, stemsUploading)}
                    </div>
                  </div>

                  <div className="flex justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className={`rounded-xl border px-5 py-2.5 text-xs font-bold ${theme.buttonOutline}`}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className={`flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-xs font-bold ${theme.accentBg}`}
                    >
                      Next: Pricing &amp; Rights <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Pricing & Rights */}
              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-extrabold">Pricing &amp; Rights</h2>

                  <label
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold ${theme.border} bg-black/10`}
                  >
                    <span>Allow Free MP3 Download (for non-profit use)?</span>
                    <input
                      type="checkbox"
                      checked={freeMp3}
                      onChange={(e) => setFreeMp3(e.target.checked)}
                      className="h-4 w-4 accent-current"
                    />
                  </label>

                  <div className={`space-y-3 rounded-2xl border p-4 ${theme.border} bg-black/10`}>
                    <p className={`text-sm font-bold ${theme.accentText}`}>
                      Non-Exclusive License Tiers
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className={`rounded-xl border p-3 ${theme.cardBg} ${theme.border}`}>
                        <label className="mb-2 flex items-center justify-between text-xs font-bold">
                          <span>MP3</span>
                          <input
                            type="checkbox"
                            checked={enableMp3}
                            onChange={(e) => setEnableMp3(e.target.checked)}
                            className="accent-current"
                          />
                        </label>
                        <input
                          type="number"
                          disabled={!enableMp3}
                          value={mp3Price}
                          onChange={(e) => setMp3Price(e.target.value)}
                          placeholder="₹499"
                          className={`w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-40 ${theme.inputBg}`}
                        />
                      </div>
                      <div className={`rounded-xl border p-3 ${theme.cardBg} ${theme.border}`}>
                        <label className="mb-2 flex items-center justify-between text-xs font-bold">
                          <span>WAV</span>
                          <input
                            type="checkbox"
                            checked={enableWav}
                            onChange={(e) => setEnableWav(e.target.checked)}
                            className="accent-current"
                          />
                        </label>
                        <input
                          type="number"
                          disabled={!enableWav}
                          value={wavPrice}
                          onChange={(e) => setWavPrice(e.target.value)}
                          placeholder="₹999"
                          className={`w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-40 ${theme.inputBg}`}
                        />
                      </div>
                      <div className={`rounded-xl border p-3 ${theme.cardBg} ${theme.border}`}>
                        <label className="mb-2 flex items-center justify-between text-xs font-bold">
                          <span>WAV + Stems</span>
                          <input
                            type="checkbox"
                            checked={enableStems}
                            onChange={(e) => setEnableStems(e.target.checked)}
                            className="accent-current"
                          />
                        </label>
                        <input
                          type="number"
                          disabled={!enableStems}
                          value={stemsPrice}
                          onChange={(e) => setStemsPrice(e.target.value)}
                          placeholder="₹1999"
                          className={`w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-40 ${theme.inputBg}`}
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 pt-2 sm:grid-cols-3">
                      <div>
                        <label
                          className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}
                        >
                          Publishing Rights (%)
                        </label>
                        <select
                          value={publishingRights}
                          onChange={(e) => setPublishingRights(e.target.value)}
                          className={`w-full rounded-xl border px-3 py-2 text-xs ${theme.inputBg}`}
                        >
                          {PUBLISHING_OPTIONS.map((p) => (
                            <option key={p} value={p} className="text-black">
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}
                        >
                          No. of Master Recordings
                        </label>
                        <select
                          value={masterRecordings}
                          onChange={(e) => setMasterRecordings(e.target.value)}
                          className={`w-full rounded-xl border px-3 py-2 text-xs ${theme.inputBg}`}
                        >
                          {MASTER_OPTIONS.map((m) => (
                            <option key={m} value={m} className="text-black">
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}
                        >
                          License Period
                        </label>
                        <select
                          value={licensePeriod}
                          onChange={(e) => setLicensePeriod(e.target.value)}
                          className={`w-full rounded-xl border px-3 py-2 text-xs ${theme.inputBg}`}
                        >
                          {LICENSE_PERIODS.map((l) => (
                            <option key={l} value={l} className="text-black">
                              {l}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
                    <label className="flex items-center justify-between text-sm font-bold text-amber-500">
                      <span>Exclusive License</span>
                      <input
                        type="checkbox"
                        checked={enableExclusive}
                        onChange={(e) => setEnableExclusive(e.target.checked)}
                        className="h-4 w-4 accent-amber-400"
                      />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}
                        >
                          Exclusive Price (₹ INR)
                        </label>
                        <input
                          type="number"
                          disabled={!enableExclusive}
                          value={exclusivePrice}
                          onChange={(e) => setExclusivePrice(e.target.value)}
                          placeholder="₹4999"
                          className={`w-full rounded-xl border px-3.5 py-2 text-sm disabled:opacity-40 ${theme.inputBg}`}
                        />
                      </div>
                      <label
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold sm:mt-5 ${theme.border} bg-black/10`}
                      >
                        <span>Price negotiable?</span>
                        <input
                          type="checkbox"
                          checked={negotiable}
                          onChange={(e) => setNegotiable(e.target.checked)}
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                    </div>
                  </div>

                  {renderDeclarationBox()}

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className={`rounded-xl border px-5 py-2.5 text-xs font-bold ${theme.buttonOutline}`}
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={publishing || anyUploading || !agreeOriginal}
                      className={`flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold disabled:opacity-50 ${theme.accentBg}`}
                    >
                      <Upload className="h-4 w-4" />
                      {publishing
                        ? "Publishing..."
                        : anyUploading
                        ? "Uploading files..."
                        : "Publish Beat"}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* ALL OTHER CATEGORIES */
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Upload {category}</h2>

              <div>
                <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Enter ${category} title`}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none ${theme.inputBg}`}
                />
              </div>

              {(category === "Lyrics" || category === "Poetry") && (
                <div>
                  <label className={`mb-1.5 block text-xs font-semibold ${theme.subtleText}`}>
                    {category} Text *
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={lyricsText}
                    onChange={(e) => setLyricsText(e.target.value)}
                    placeholder={`Write or paste your ${category.toLowerCase()} here...`}
                    className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none ${theme.inputBg}`}
                  />
                </div>
              )}

              {category !== "Lyrics" && category !== "Poetry" && (
                <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-5 text-center">
                  <Upload className={`mx-auto mb-2 h-7 w-7 ${theme.accentText}`} />
                  <p className="text-xs font-bold">
                    Upload {category} File {category === "Cover Art" ? "(1:1 Square)" : ""}
                  </p>
                  <label
                    className={`mt-3 inline-block cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${theme.buttonOutline}`}
                  >
                    Choose File
                    <input
                      type="file"
                      accept={
                        category === "Cover Art"
                          ? "image/*"
                          : category === "Visualiser"
                          ? "video/*"
                          : "audio/*,.zip,.rar"
                      }
                      className="hidden"
                      onChange={(e) =>
                        handleFile(
                          e,
                          category.toLowerCase().replace(/\s+/g, "-"),
                          setMainFileUrl,
                          setMainFileName,
                          setMainProgress,
                          setMainUploading,
                          category === "Cover Art"
                        )
                      }
                    />
                  </label>
                  {renderProgress(mainFileName, mainProgress, mainUploading)}
                </div>
              )}

              {category !== "Cover Art" && (
                <div className="rounded-2xl border-2 border-dashed border-current/20 bg-black/10 p-4 text-center">
                  <p className="text-xs font-bold">Thumbnail / Cover Art (Optional, 1:1 Square)</p>
                  <label
                    className={`mt-2 inline-block cursor-pointer rounded-full border px-4 py-1 text-xs font-semibold ${theme.buttonOutline}`}
                  >
                    Choose Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFile(
                          e,
                          "thumb",
                          setThumbUrl,
                          setThumbName,
                          setThumbProgress,
                          setThumbUploading,
                          true
                        )
                      }
                    />
                  </label>
                  {renderProgress(thumbName, thumbProgress, thumbUploading)}
                </div>
              )}

              <div>
                <label
                  className={`mb-1.5 flex items-center gap-1.5 text-xs font-semibold ${theme.subtleText}`}
                >
                  <Tag className={`h-3.5 w-3.5 ${theme.accentText}`} />
                  Add Tags
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="e.g., sad, hindi, aesthetic"
                    className={`flex-1 rounded-xl border px-4 py-2 text-sm outline-none ${theme.inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className={`rounded-xl border px-4 text-xs font-bold ${theme.buttonOutline}`}
                  >
                    Add
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className={`flex items-center gap-1 rounded-full border border-current/20 bg-current/10 px-2.5 py-1 text-xs font-semibold ${theme.accentText}`}
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => setTags(tags.filter((x) => x !== t))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}>
                    Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    required={!isRoyaltyFree}
                    disabled={isRoyaltyFree}
                    value={isRoyaltyFree ? "0" : price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm disabled:opacity-40 ${theme.inputBg}`}
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}>
                    Licensing Type
                  </label>
                  <select
                    value={rights}
                    onChange={(e) => setRights(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${theme.inputBg}`}
                  >
                    <option value="Exclusive" className="text-black">
                      Exclusive
                    </option>
                    <option value="Non-Exclusive" className="text-black">
                      Non-Exclusive
                    </option>
                    <option value="Bidding" className="text-black">
                      Bidding
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    className={`mb-1 flex items-center gap-1 text-xs font-semibold ${theme.subtleText}`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    Publishing Rights (%)
                  </label>
                  <select
                    value={publishingRights}
                    onChange={(e) => setPublishingRights(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${theme.inputBg}`}
                  >
                    {PUBLISHING_OPTIONS.map((p) => (
                      <option key={p} value={p} className="text-black">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${theme.subtleText}`}>
                    License Period
                  </label>
                  <select
                    value={licensePeriod}
                    onChange={(e) => setLicensePeriod(e.target.value)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${theme.inputBg}`}
                  >
                    {LICENSE_PERIODS.map((l) => (
                      <option key={l} value={l} className="text-black">
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {renderDeclarationBox()}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={publishing || anyUploading || !agreeOriginal}
                  className={`flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold disabled:opacity-50 ${theme.accentBg}`}
                >
                  <Upload className="h-4 w-4" />
                  {publishing
                    ? "Publishing..."
                    : anyUploading
                    ? "Uploading files..."
                    : `Publish ${category}`}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </main>
  );
}