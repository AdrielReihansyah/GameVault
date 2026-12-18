import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { getServerSessionUser } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Panel administrasi GameVault untuk mengelola data master game, genre, publisher, dan moderasi ulasan.",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Bagian 3.F: Proteksi role admin wajib diverifikasi di server
  const user = await getServerSessionUser();

  if (!user) {
    redirect(`${ROUTES.login}?next=${ROUTES.dashboard.root}`);
  }

  if (user.role !== "admin") {
    redirect(ROUTES.home);
  }

  return (
    <Section pad="sm">
      <Container>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-accent">RUANG ADMINISTRATOR</p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-ink">
              Dashboard Pengelola GameVault
            </h1>
          </div>
          <span className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink-secondary">
            Admin aktif: {user.email}
          </span>
        </div>

        <DashboardNav />
        <div className="mt-6">{children}</div>
      </Container>
    </Section>
  );
}
