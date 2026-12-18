import type { Metadata } from "next";
import { listCatalogGames } from "@/lib/data";
import { getTopCheapSharkDeals } from "@/lib/cheapshark";
import {
  FeaturedCatalogSection,
  HomeHeroSection,
  LiveDealsTickerSection,
} from "@/components/home/home-sections";

export const metadata: Metadata = {
  title: "Beranda · Arsip Katalog & Pelacak Progres Game",
  description:
    "Temukan referensi game terbaik, kelola antrean backlog hingga tamat, dan pantau perbandingan diskon toko PC secara langsung.",
};

export default async function HomePage() {
  const [{ games }, topDeals] = await Promise.all([
    listCatalogGames({ limit: 8 }),
    getTopCheapSharkDeals(4),
  ]);

  const featured = games.find((g) => g.featured) ?? games[0];

  return (
    <>
      <HomeHeroSection featuredGame={featured} />
      <FeaturedCatalogSection games={games} />
      <LiveDealsTickerSection deals={topDeals} />
    </>
  );
}
