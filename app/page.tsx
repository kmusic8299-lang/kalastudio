"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Upload,
  Search,
  Music,
  Feather,
  Image as ImageIcon,
  Layers,
  Video,
  Heart,
  Play,
  LogIn,
  LogOut,
  User,
  X,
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
  created_at: string;
};

const CATEGORIES = ["All", "Beat", "Lyrics", "Poetry", "Cover Art", "Visualiser", "Sample Pack"];

export default function Home() {
  const [creations, setCreations] = useState<Creation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Buy / Bid Modal state
  const [activeItem, setActiveItem] = useState<Creation | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [buyerEmailInput, setBuyerEmailInput] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  useEffect(() => {
    const fetchCreations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("creations")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setCreations(data);
      }
      setLoading(false);
    };

    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      const email = data.user?.email || null;
      setUserEmail(email);
      if (email) setBuyerEmailInput(email);
    };

    fetchCreations();
    checkUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setBuyerEmailInput("");
    alert("Logged out successfully!");
  };

  const openOrderModal = (item: Creation) => {
    setActiveItem(item);
    setBidAmount(String(item.price));
    setUpiId("");
    setBuyerEmailInput(userEmail || "");
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    setSubmittingOrder(true);
    const isBidding = activeItem.rights === "Bidding";

    const { error } = await supabase.from("orders").insert([
      {
        creation_id: activeItem.id,
        buyer_email: buyerEmailInput,
        amount: isBidding ? Number(bidAmount) : Number(activeItem.price),
        type: isBidding ? "bid" : "buy",
        upi_id: isBidding ? null : upiId,
        status: "pending",
      },
    ]);

    setSubmittingOrder(false);

    if (error) {
      alert("Order error: " + error.message);
    } else {
      alert(
        isBidding
          ? `Aapki ₹${bidAmount} ki bid "${activeItem.title}" par lag gayi!`
          : `Order request sent! UPI (${upiId}) se ₹${activeItem.price} ki request save ho gayi.`
      );
      setActiveItem(null);
    }
  };

  const filteredCreations = creations.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(q) ||
      (item.mood && item.mood.toLowerCase().includes(q)) ||
      (item.key_scale && item.key_scale.toLowerCase().includes(q)) ||
      (item.bpm && String(item.bpm).includes(q));
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (category: string) => {
    if (category === "Beat") return <Music className="h-6 w-6 text-amber-400" />;
    if (category === "Sample Pack") return <Layers className="h-6 w-6 text-amber-400" />;
    if (category === "Lyrics" || category === "Poetry") return <Feather className="h-6 w-6 text-amber-400" />;
    if (category === "Visualiser") return <Video className="h-6 w-6 text-amber-400" />;
    return <ImageIcon className="h-6 w-6 text-amber-400" />;
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-2 text-xl font-bold">
            <Sparkles className="h-6 w-6 text-amber-400" />
            <span>KalaStudio</span>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 md:flex">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search beats, lyrics, BPM, mood..."
              className="w-56 bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
            />
          </div>

          <div className="flex items-center gap-3">
            {userEmail ? (
              <>
                <span className="hidden items-center gap-1 text-xs text-zinc-300 sm:flex">
                  <User className="h-4 w-4 text-amber-400" />
                  {userEmail.split("@")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-rose-500 hover:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-400 hover:text-amber-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
            )}

            <Link
              href="/upload"
              className="flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300 sm:text-sm"
            >
              <Upload className="h-4 w-4" />
              Upload
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Discover & Sell Original <span className="text-amber-400">Creative Work</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-400 sm:text-base">
          Beats, lyrics, poetry, cover art, visualisers aur sample packs—seedha creators se exclusive rights ke saath.
        </p>

        {/* Category Filter */}
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                selectedCategory === cat
                  ? "bg-amber-400 text-zinc-950"
                  : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Live Feed from Supabase */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        {loading ? (
          <p className="text-center text-sm text-zinc-400">Loading creations...</p>
        ) : filteredCreations.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-10 text-center">
            <p className="text-zinc-300">Abhi koi creation nahi mila.</p>
            <Link
              href="/upload"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
            >
              <Upload className="h-4 w-4" />
              Pehla Creation Upload Karein
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCreations.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-zinc-600"
              >
                <div>
                  {/* Card Top */}
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-xs font-medium text-amber-400">
                      {item.category}
                    </span>
                    <button className="text-zinc-500 transition hover:text-rose-400">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Preview Area (Audio / Image / Video) */}
                  <div className="mb-4 overflow-hidden rounded-xl bg-zinc-950">
                    {item.file_url && item.category === "Cover Art" ? (
                      <img
                        src={item.file_url}
                        alt={item.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : item.file_url && item.category === "Visualiser" ? (
                      <video
                        src={item.file_url}
                        controls
                        className="h-48 w-full object-cover"
                      />
                    ) : item.file_url && (item.category === "Beat" || item.category === "Sample Pack") ? (
                      <div className="flex flex-col items-center justify-center gap-3 p-5">
                        <Music className="h-6 w-6 text-amber-400" />
                        <audio controls src={item.file_url} className="w-full" />
                      </div>
                    ) : (
                      <div className="flex h-28 items-center justify-center">
                        {item.category === "Beat" || item.category === "Sample Pack" ? (
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-400">
                            <Play className="h-6 w-6" />
                          </div>
                        ) : (
                          getCategoryIcon(item.category)
                        )}
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-lg font-bold text-zinc-100">{item.title}</h2>

                  {/* Tags (BPM, Key, Mood) */}
                  {(item.bpm || item.key_scale || item.mood) && (
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-400">
                      {item.bpm && (
                        <span className="rounded bg-zinc-800 px-2 py-1">{item.bpm} BPM</span>
                      )}
                      {item.key_scale && (
                        <span className="rounded bg-zinc-800 px-2 py-1">{item.key_scale}</span>
                      )}
                      {item.mood && (
                        <span className="rounded bg-zinc-800 px-2 py-1">{item.mood}</span>
                      )}
                    </div>
                  )}

                  {/* Lyrics Preview */}
                  {item.lyrics_text && (
                    <p className="mt-3 line-clamp-2 text-xs italic text-zinc-400">
                      &ldquo;{item.lyrics_text}&rdquo;
                    </p>
                  )}
                </div>

                {/* Price & Rights */}
                <div className="mt-5 flex items-center justify-between border-t border-zinc-800 pt-4">
                  <div>
                    <p className="text-lg font-extrabold text-amber-400">₹{item.price}</p>
                    <p className="text-xs text-zinc-500">{item.rights}</p>
                  </div>
                  <button
                    onClick={() => openOrderModal(item)}
                    className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
                  >
                    {item.rights === "Bidding" ? "Place Bid" : "Buy Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Buy / Bid Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold uppercase text-amber-400">
                  {activeItem.rights === "Bidding" ? "Place a Bid" : "UPI Checkout"}
                </span>
                <h3 className="mt-1 text-xl font-bold">{activeItem.title}</h3>
              </div>
              <button
                onClick={() => setActiveItem(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleOrderSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={buyerEmailInput}
                  onChange={(e) => setBuyerEmailInput(e.target.value)}
                  placeholder="buyer@example.com"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </div>

              {activeItem.rights === "Bidding" ? (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Your Bid Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={activeItem.price}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                  />
                  <p className="mt-1 text-xs text-zinc-500">
                    Starting price: ₹{activeItem.price}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    UPI ID (Google Pay / PhonePe / Paytm)
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@upi"
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
                  />
                  <p className="mt-2 text-sm font-semibold text-amber-400">
                    Total Payable: ₹{activeItem.price} ({activeItem.rights})
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingOrder}
                className="w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
              >
                {submittingOrder
                  ? "Processing..."
                  : activeItem.rights === "Bidding"
                  ? "Submit Bid"
                  : `Confirm Order (₹${activeItem.price})`}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}