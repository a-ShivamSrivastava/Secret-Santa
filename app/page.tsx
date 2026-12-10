import { Suspense } from "react";
import { connection } from "next/server";
import { Snowfall } from "@/components/christmas/Snowfall";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WishlistExperience } from "@/components/wishlist/WishlistExperience";
import { getWishlists } from "@/lib/services/wishlist-service";
import type { Wishlist } from "@/types/wishlist";

async function WishlistLoader() {
  await connection();

  let initialWishlists: Wishlist[] = [];
  let initialTotal = 0;
  let initialHasMore = false;
  let initialError = false;

  try {
    const data = await getWishlists({ limit: 24, offset: 0 });
    initialWishlists = data.wishlists;
    initialTotal = data.total;
    initialHasMore = data.hasMore;
  } catch (error) {
    console.error("Failed to load initial wishlists:", error);
    initialError = true;
  }

  return (
    <WishlistExperience
      initialWishlists={initialWishlists}
      initialTotal={initialTotal}
      initialHasMore={initialHasMore}
      initialError={initialError}
    />
  );
}

function WishlistLoadingFallback() {
  return (
    <section className="relative z-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/15 bg-white/5 p-12 text-center text-emerald-100/80">
        Loading wishes from Santa&apos;s workshop...
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-gradient-to-b from-[#081523] via-[#0B231F] to-[#081523]">
      <Snowfall />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<WishlistLoadingFallback />}>
          <WishlistLoader />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
