import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun GameVault baru untuk menyimpan wishlist dan mencatat progres bermain game.",
};

export default function RegisterPage() {
  return (
    <Section>
      <Container>
        <Suspense fallback={<div className="mx-auto h-96 max-w-md animate-pulse rounded-2xl bg-surface" />}>
          <AuthForm mode="register" />
        </Suspense>
      </Container>
    </Section>
  );
}
