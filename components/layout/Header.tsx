import { Sparkles, Gift, ChevronDown } from "lucide-react";
import { ChristmasLights } from "@/components/christmas/ChristmasLights";
import { SantaSleigh } from "@/components/christmas/SantaSleigh";
import { Reindeer } from "@/components/christmas/Reindeer";
import {
  ChristmasTreeIcon,
  StarIcon,
} from "@/components/christmas/FestiveDecorations";

export function Header() {
  return (
    <header className="relative overflow-hidden bg-gradient-to-b from-[#071320] via-[#0B221E] to-[#0D2B22] border-b border-white/10">
      {/* Subtle starry glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(251,191,36,0.12),transparent_42%),radial-gradient(circle_at_80%_20%,rgba(200,29,37,0.16),transparent_40%)]"
      />

      <ChristmasLights />

      <div className="relative z-20 mx-auto max-w-6xl px-4 pt-2 pb-12 sm:px-6 lg:px-8">
        {/* Top bar */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between py-3"
        >
          <a
            href="#"
            className="inline-flex items-center gap-2.5 text-white font-display text-lg sm:text-xl font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] rounded-lg px-2 py-1"
          >
            <ChristmasTreeIcon className="w-7 h-7" />
            <span>Amicus Wishboard</span>
          </a>

          <div className="flex items-center gap-3">
            <a
              href="#all-wishlists"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              Browse Wishlists
            </a>
            <a
              href="#create-wishlist"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C81D25] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#C81D25]/30 hover:bg-[#DC2626] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Add Your Wish</span>
            </a>
          </div>
        </nav>

        <SantaSleigh />

        {/* Hero Copy */}
        <div className="mt-2 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-[#FDE68A] mb-5">
            <StarIcon className="w-4 h-4" />
            <span>Magic Post to Santa&apos;s Workshop</span>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#FFFDF9] max-w-3xl leading-[1.12] drop-shadow-sm">
            What&apos;s on Your{" "}
            <span className="text-[#FDE68A]">Christmas Wishlist?</span>
          </h1>

          <p className="mt-4 max-w-2xl text-base sm:text-lg text-emerald-50/85 leading-relaxed">
            Share up to four holiday wishes with Santa and watch everyone&apos;s
            dreams drift gently across the winter sky. Every wish is saved for
            the entire Amicus Family to see!
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#create-wishlist"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#C81D25] px-7 py-3.5 text-base font-bold text-white shadow-[0_10px_30px_rgba(200,29,37,0.45)] hover:bg-[#DC2626] hover:-translate-y-0.5 active:translate-y-0 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              <Gift className="w-5 h-5" aria-hidden="true" />
              <span>Create Your Wishlist</span>
            </a>

            <a
              href="#floating-sky"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-base font-semibold text-white hover:bg-white/15 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            >
              <span>See Floating Wishes</span>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs sm:text-sm text-emerald-100/75">
            <Reindeer className="w-12 h-12 shrink-0" />
            <span>Rudolph &amp; the elves are watching for new wishes!</span>
          </div>
        </div>
      </div>
    </header>
  );
}
