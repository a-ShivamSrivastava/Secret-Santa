import {
  CandyCaneIcon,
  ChristmasTreeIcon,
  SnowflakeIcon,
} from "@/components/christmas/FestiveDecorations";

export function Footer() {
  return (
    <footer className="relative z-20 mt-auto border-t border-white/10 bg-[#06101B] text-emerald-50/80">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <ChristmasTreeIcon className="w-8 h-8" />
            <div>
              <p className="font-display text-lg font-bold text-[#FFFDF9]">
                Amicus Wishboard
              </p>
              <p className="text-xs text-emerald-100/65">
                Spreading Christmas cheer across Amicus, one wish at a time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-emerald-100/75">
            <CandyCaneIcon className="w-6 h-6" />
            <span>Wishing you a magical holiday season!</span>
            <SnowflakeIcon className="w-6 h-6" />
          </div>
        </div>
      </div>
    </footer>
  );
}
