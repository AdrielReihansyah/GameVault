import { prisma } from "@/lib/prisma";
import { AdminReviewsManager } from "@/components/dashboard/admin-reviews-manager";
import type { ReviewDto } from "@/types/gamevault";

export default async function DashboardReviewsPage() {
  const rows = await prisma.review.findMany({
    include: {
      user: { select: { id: true, name: true } },
      game: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const reviews: ReviewDto[] = rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    gameId: r.gameId,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt.toISOString(),
    user: r.user,
    game: r.game,
  }));

  return <AdminReviewsManager reviews={reviews} />;
}
