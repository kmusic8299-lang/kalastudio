"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload, Music, Feather, Image as ImageIcon, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function UploadPage() {
  const [category, setCategory] = useState("Beat");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [bpm, setBpm] = useState("");
  const [keyScale, setKeyScale] = useState("");
  const [mood, setMood] = useState("");
  const [lyricsText, setLyricsText] = useState("");
  const [rights, setRights] = useState("Exclusive");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    let fileUrl: string | null = null;

    if (file) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("creations-files")
        .upload(fileName, file);

      if (uploadError) {
        setSaving(false);
        alert("File upload error: " + uploadError.message);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("creations-files")
        .getPublicUrl(fileName);

      fileUrl = publicData.publicUrl;
    }

    const { error } = await supabase.from("creations").insert([
      {
        title,
        category,
        price: Number(price),
        bpm: bpm ? Number(bpm) : null,
        key_scale: keyScale || null,
        mood: mood || null,
        lyrics_text: lyricsText || null,
        rights,
        file_url: fileUrl,
      },
    ]);

    setSaving(false);

    if (error) {
      alert("Error saving: " + error.message);
    } else {
      alert(`"${title}" successfully Supabase mein save ho gaya!`);
      setTitle("");
      setPrice("");
      setBpm("");
      setKeyScale("");
      setMood("");
      setLyricsText("");
      setFile(null);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <nav className="border-b border-zinc-800 bg-zinc-950">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Feed
          </Link>
          <div className="flex items-center gap-2 text-lg font-bold">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <span>KalaStudio</span>
          </div>
        </div>
      </nav>

      {/* Form Container */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-extrabold">Upload Your Creation</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Beats, lyrics, poetry, cover art, visualisers, ya sample packs share karein aur apne exclusive rights set karein.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">Category</label>
            <div className="flex flex-wrap gap-2">
              {["Beat", "Lyrics", "Poetry", "Cover Art", "Visualiser", "Sample Pack"].map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    category === cat
                      ? "bg-amber-400 text-zinc-950"
                      : "border border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Midnight Mumbai (Lo-Fi Trap)"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
            />
          </div>

          {/* Conditional Fields: Beat / Sample Pack */}
          {(category === "Beat" || category === "Sample Pack") && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">BPM</label>
                <input
                  type="number"
                  value={bpm}
                  onChange={(e) => setBpm(e.target.value)}
                  placeholder="140"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Key</label>
                <input
                  type="text"
                  value={keyScale}
                  onChange={(e) => setKeyScale(e.target.value)}
                  placeholder="C Minor"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Mood</label>
                <input
                  type="text"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  placeholder="Dark, Chill"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
                />
              </div>
            </div>
          )}

          {/* Conditional Fields: Lyrics / Poetry */}
          {(category === "Lyrics" || category === "Poetry") && (
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Preview / Lines
              </label>
              <textarea
                rows={4}
                value={lyricsText}
                onChange={(e) => setLyricsText(e.target.value)}
                placeholder="Apni lyrics ya poetry ki kuch lines yahan likhein..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
              />
            </div>
          )}

          {/* File Upload Box */}
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 bg-zinc-950/60 p-8 text-center">
            {category === "Beat" || category === "Sample Pack" ? (
              <Music className="mb-2 h-8 w-8 text-amber-400" />
            ) : category === "Lyrics" || category === "Poetry" ? (
              <Feather className="mb-2 h-8 w-8 text-amber-400" />
            ) : (
              <ImageIcon className="mb-2 h-8 w-8 text-amber-400" />
            )}
            <p className="text-sm text-zinc-300">Upload your {category} file</p>
            <p className="mt-1 text-xs text-zinc-500">MP3, WAV, PNG, JPG, ya MP4</p>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-4 text-xs text-zinc-400"
            />
            {file && (
              <p className="mt-2 text-xs text-amber-400">Selected: {file.name}</p>
            )}
          </div>

          {/* Price & Rights */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Price (₹)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1499"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">License Type</label>
              <select
                value={rights}
                onChange={(e) => setRights(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-amber-400"
              >
                <option value="Exclusive">Exclusive Rights</option>
                <option value="Non-Exclusive">Non-Exclusive Lease</option>
                <option value="Bidding">Open for Bidding</option>
              </select>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {saving ? "Uploading & Saving..." : `Publish ${category}`}
          </button>
        </form>
      </section>
    </main>
  );
}