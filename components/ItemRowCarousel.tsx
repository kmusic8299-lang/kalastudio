"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

interface ItemRowCarouselProps {
  title: string;
  items: any[];
  seeAllHref?: string;
  onSeeAll?: () => void;
  renderCard: (item: any) => React.ReactNode;
}

export default function ItemRowCarousel({
  title,
  items,
  seeAllHref,
  onSeeAll,
  renderCard,
}: ItemRowCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Ek row mein max 2 slides (5 items per slide = 10 items)
  const visibleItems = items.slice(0, 10);

  const handleSlide = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = el.clientWidth;
    el.scrollBy({
      left: direction === "right" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  if (!items || items.length === 0) return null;

  return (
    <section className="w-full mb-8">
      {/* Row Header: Phone par "See All", PC par Arrows */}
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">
          {title}
        </h2>

        {/* Phone Only: See All Button */}
        <div className="flex sm:hidden">
          {seeAllHref ? (
            <Link
              href={seeAllHref}
              className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
            >
              <span>See All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onSeeAll}
              className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
            >
              <span>See All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* PC / Desktop Only: Slide Arrows */}
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSlide("left")}
            aria-label={`Scroll ${title} left`}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSlide("right")}
            aria-label={`Scroll ${title} right`}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Row: Phone par 3 items, PC par 5 items */}
      <div
        ref={scrollRef}
        className="flex gap-1.5 sm:gap-4 overflow-x-auto scroll-smooth pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {visibleItems.map((item, idx) => (
          <div
            key={item.id || idx}
            className="shrink-0 w-[calc(33.333%-6px)] sm:w-[calc(20%-13px)]"
          >
            {renderCard(item)}
          </div>
        ))}

        {/* 2 Slides ke baad See All Card */}
        <div className="shrink-0 w-[calc(25%-5px)] sm:w-[calc(20%-13px)] flex">
          {seeAllHref ? (
            <Link
              href={seeAllHref}
              className="w-full min-h-[120px] sm:min-h-[240px] rounded-xl sm:rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 flex flex-col items-center justify-center gap-1 text-white text-[10px] sm:text-sm font-semibold transition text-center p-1"
            >
              <span>See All</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onSeeAll}
              className="w-full min-h-[120px] sm:min-h-[240px] rounded-xl sm:rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 flex flex-col items-center justify-center gap-1 text-white text-[10px] sm:text-sm font-semibold transition text-center p-1"
            >
              <span>See All</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}