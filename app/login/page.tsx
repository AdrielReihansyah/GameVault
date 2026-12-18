import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun GameVault untuk mengelola wishlist, status tamat, dan ulasan game.",
};

export default function LoginPage() {
  return (
    <Section>
      <Container>
        <Suspense fallback={<div className="mx-auto h-96 max-w-md animate-pulse rounded-2xl bg-surface" />}>
          <AuthForm mode="login" />
        </Suspense>
      </Container>
    </Section>
  );
}
