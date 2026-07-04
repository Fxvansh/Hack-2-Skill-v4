"use client";

import * as React from "react";
import { ArrowRight, Loader2, Minus, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DiscoverRequest } from "@/lib/types";

const INTERESTS = [
  "Food & markets",
  "History & heritage",
  "Art & architecture",
  "Music & nightlife",
  "Nature & outdoors",
  "Craft & shopping",
  "Spiritual & ritual",
  "Local life",
];

const STYLES = ["Relaxed", "Balanced", "Packed"];

const EXAMPLES = ["Kyoto", "Oaxaca", "Varanasi", "Lisbon", "Marrakech"];

export function DiscoverForm({
  onSubmit,
  loading,
}: {
  onSubmit: (payload: DiscoverRequest) => void;
  loading: boolean;
}) {
  const [destination, setDestination] = React.useState("");
  const [interests, setInterests] = React.useState<string[]>([]);
  const [style, setStyle] = React.useState("Balanced");
  const [days, setDays] = React.useState(3);

  function toggleInterest(value: string) {
    setInterests((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value],
    );
  }

  function submit() {
    if (!destination.trim() || loading) return;
    onSubmit({ destination: destination.trim(), interests, style, days });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.03] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Where are you headed? A city, region, or country"
            className="pl-11"
            aria-label="Destination"
          />
        </div>
        <Button size="lg" onClick={submit} disabled={loading || !destination.trim()}>
          {loading ? (
            <>
              <Loader2 className="animate-spin" />
              Exploring
            </>
          ) : (
            <>
              Explore
              <ArrowRight />
            </>
          )}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Try</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setDestination(ex)}
            className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            What pulls you in?
          </p>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => {
              const on = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(interest)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    on
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                  )}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-x-10 gap-y-5">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Pace
            </p>
            <div className="inline-flex rounded-lg border border-border p-1">
              {STYLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm transition-colors",
                    style === s
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Days
            </p>
            <div className="inline-flex items-center gap-1 rounded-lg border border-border p-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setDays((d) => Math.max(1, d - 1))}
                aria-label="Fewer days"
              >
                <Minus className="size-4" />
              </Button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">{days}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setDays((d) => Math.min(21, d + 1))}
                aria-label="More days"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
