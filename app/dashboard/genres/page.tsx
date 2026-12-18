import { prisma } from "@/lib/prisma";
import { AdminGenresManager } from "@/components/dashboard/admin-genres-manager";

export default async function DashboardGenresPage() {
  const genres = await prisma.genre.findMany({
    include: { _count: { select: { games: true } } },
    orderBy: { name: "asc" },
  });

  return <AdminGenresManager genres={genres} />;
}
