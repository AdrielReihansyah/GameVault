import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export default function GameDetailLoading() {
  return (
    <Section pad="sm">
      <Container>
        <div className="h-4 w-36 animate-pulse rounded bg-surface" />
        <div className="mt-5 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-[420px] animate-pulse rounded-2xl border border-line bg-surface" />
            <div className="h-56 animate-pulse rounded-xl border border-line bg-surface" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />
            <div className="h-56 animate-pulse rounded-xl border border-line bg-surface" />
          </div>
        </div>
      </Container>
    </Section>
  );
}
