"use client";

import * as React from "react";
import { Compass, Sparkles } from "lucide-react";
import { DiscoverForm } from "@/components/discover-form";
import { DiscoveryResults } from "@/components/discovery-results";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DiscoverRequest, DiscoveryResult } from "@/lib/types";

function LoadingGrid() {
  return (
    <section
      className="mx-auto w-full max-w-5xl px-5 pb-24"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Building your cultural guide</span>
      <div className="mb-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-9 w-64" />
        <Skeleton className="mt-4 h-4 w-full max-w-xl" />
        <Skeleton className="mt-2 h-4 w-3/4 max-w-md" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <Skeleton className="h-32 w-full rounded-b-none" />
            <CardHeader>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-9 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [result, setResult] = React.useState<DiscoveryResult | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  async function handleDiscover(payload: DiscoverRequest) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Something went wrong. Try again.");
        return;
      }
      setResult(data as DiscoveryResult);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  return (
    <main className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-primary" />
            <span className="font-display text-xl">Wayfare</span>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            Powered by Groq
          </span>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <div className="grain absolute inset-0 opacity-60" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-16 pb-10 text-center sm:pt-24">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            AI cultural travel guide
          </p>
          <h1 className="mt-5 font-display text-5xl leading-[1.03] text-foreground sm:text-7xl">
            Meet the place,
            <br className="hidden sm:block" /> not the <em className="italic text-primary">postcard</em>.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Tell Wayfare where you're going. Get the sights worth your time, the corners locals
            keep to themselves, and immersive stories that make a place stick.
          </p>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-6">
          <DiscoverForm onSubmit={handleDiscover} loading={loading} />
        </div>
      </section>

      <div className="pt-10">
        {loading && <LoadingGrid />}

        {!loading && error && (
          <section className="mx-auto w-full max-w-2xl px-5 pb-24">
            <div
              className="rounded-xl border border-border bg-card p-6 text-center"
              role="alert"
            >
              <p className="font-display text-2xl text-foreground">That didn&apos;t work</p>
              <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            </div>
          </section>
        )}

        {!loading && !error && result && <DiscoveryResults result={result} />}

        {!loading && !error && !result && (
          <section className="mx-auto w-full max-w-2xl px-5 pb-24 text-center">
            <p className="text-sm text-muted-foreground">
              Pick a destination above to build your cultural guide.
            </p>
          </section>
        )}
      </div>

      <footer className="border-t border-border">
        <div className="mx-auto w-full max-w-5xl px-5 py-6 text-center text-xs text-muted-foreground">
          Guides are generated live by gpt-oss-120b on Groq. Details can shift, so double-check
          hours and dates before you go.
        </div>
      </footer>
    </main>
  );
}
