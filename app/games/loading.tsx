import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export default function GamesLoading() {
  return (
    <Section pad="sm">
      <Container>
        <div className="h-8 w-48 animate-pulse rounded-md bg-surface" />
        <div className="mt-3 h-4 w-80 animate-pulse rounded-md bg-surface" />
        <div className="mt-6 h-28 w-full animate-pulse rounded-xl border border-line bg-surface" />
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-line bg-surface"
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
