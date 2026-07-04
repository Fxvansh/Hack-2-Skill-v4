"use client";

import * as React from "react";
import { BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Place } from "@/lib/types";

export function StoryPanel({ place, destination }: { place: Place; destination: string }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "streaming" | "done" | "error">("idle");
  const startedRef = React.useRef(false);
  const abortRef = React.useRef<AbortController | null>(null);

  const runStory = React.useCallback(async () => {
    setText("");
    setStatus("streaming");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          place: place.name,
          context: `${place.category}. ${place.description}`,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => "");
        setText(msg || "Couldn't load the story. Try again.");
        setStatus("error");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setText((prev) => prev + decoder.decode(value, { stream: true }));
      }
      setStatus("done");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setText("Couldn't load the story. Check your connection and try again.");
      setStatus("error");
    }
  }, [destination, place]);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next && !startedRef.current) {
      startedRef.current = true;
      void runStory();
    }
    if (!next) {
      abortRef.current?.abort();
      startedRef.current = false;
      setStatus("idle");
      setText("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="px-2 text-primary hover:bg-primary/10">
          <BookOpen className="size-4" />
          Read the story
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <p className="text-xs font-medium uppercase tracking-wider text-accent">
            {destination}
          </p>
          <DialogTitle>{place.name}</DialogTitle>
        </DialogHeader>

        <div
          className="max-h-[55vh] overflow-y-auto pr-1"
          aria-live="polite"
          aria-busy={status === "streaming"}
        >
          {status === "streaming" && text.length === 0 ? (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Writing your arrival...
            </div>
          ) : (
            <p
              className={
                "story-body whitespace-pre-wrap text-[15px] leading-7 text-foreground/90 " +
                (status === "error" ? "text-muted-foreground" : "")
              }
            >
              {text}
              {status === "streaming" && (
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-primary align-middle" />
              )}
            </p>
          )}
        </div>

        <style>{`
          .story-body::first-letter {
            font-family: var(--font-display);
            font-size: 3rem;
            line-height: 2.5rem;
            font-weight: 600;
            float: left;
            margin-right: 0.5rem;
            color: var(--color-primary);
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
