import { listAllGenres, listAllPublishers, listCatalogGames } from "@/lib/data";
import { AdminGamesManager } from "@/components/dashboard/admin-games-manager";

export default async function DashboardGamesPage() {
  const [{ games }, genres, publishers] = await Promise.all([
    listCatalogGames(),
    listAllGenres(),
    listAllPublishers(),
  ]);

  return <AdminGamesManager games={games} genres={genres} publishers={publishers} />;
}
