import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getServerSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BacklogBoardClient } from "@/components/backlog/backlog-board-client";
import { ROUTES } from "@/lib/routes";
import type { BacklogDto } from "@/types/gamevault";

export const metadata: Metadata = {
  title: "Backlog & Wishlist Pribadi",
  description:
    "Kelola daftar wishlist pribadi serta pantau progres bermain dari belum dimainkan hingga tamat.",
};

export default async function BacklogPage() {
  const user = await getServerSessionUser();
  if (!user) {
    redirect(`${ROUTES.login}?next=${ROUTES.backlog}`);
  }

  const rows = await prisma.backlog.findMany({
    where: { userId: user.id },
    include: {
      game: {
        select: {
          id: true,
          title: true,
          slug: true,
          coverUrl: true,
          releaseYear: true,
          developer: true,
          genres: { select: { id: true, name: true, slug: true } },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const items: BacklogDto[] = rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    gameId: row.gameId,
    wishlisted: row.wishlisted,
    status: row.status,
    hoursPlayed: row.hoursPlayed,
    notes: row.notes,
    updatedAt: row.updatedAt.toISOString(),
    game: row.game,
  }));

  return (
    <Section pad="sm">
      <Container>
        <div className="mb-6">
          <p className="font-mono text-xs text-accent">KOLEKSI PRIBADI · {user.name.toUpperCase()}</p>
          <h1 className="mt-1 font-serif text-[clamp(28px,4vw,40px)] font-medium text-ink">
            Backlog & Wishlist
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Perbarui status bermain atau hapus game yang sudah tidak ada di daftar antreanmu.
          </p>
        </div>

        <BacklogBoardClient initialItems={items} />
      </Container>
    </Section>
  );
}
