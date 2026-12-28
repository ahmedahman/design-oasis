"use client";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="bg-canvas flex min-h-svh items-center">
      <Container>
        <h1 className="font-display max-w-2xl text-5xl leading-[1.05] tracking-tight text-balance md:text-7xl">
          Something went wrong
        </h1>
        <p className="text-muted mt-6 max-w-md">This page failed to load. Please try again.</p>
        <Button onClick={reset} className="mt-10">
          Try again
        </Button>
      </Container>
    </main>
  );
}
