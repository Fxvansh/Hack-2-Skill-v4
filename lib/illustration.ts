// Pure, deterministic helpers for the procedural place illustrations.
// Kept free of JSX so they can be unit tested in a node environment.

export type Palette = {
  skyTop: string;
  skyBottom: string;
  sun: string;
  far: string;
  mid: string;
  near: string;
  motif: string;
};

export type Motif = "dome" | "spire" | "roofs" | "lanterns" | "path" | "none";

export interface Scene {
  palette: Palette;
  id: string;
  sunX: number;
  sunY: number;
  farLift: number;
  midLift: number;
  motif: Motif;
}

export const PALETTES: Palette[] = [
  { skyTop: "#dcede4", skyBottom: "#f3ead9", sun: "#d9892b", far: "#3f7d63", mid: "#2f6b57", near: "#1f5644", motif: "#123c30" },
  { skyTop: "#f6e3d4", skyBottom: "#efd0bd", sun: "#c25b3a", far: "#9c5040", mid: "#7a3b2e", near: "#5e2c22", motif: "#3f1c16" },
  { skyTop: "#fbeacd", skyBottom: "#f7d9a8", sun: "#e0912b", far: "#caa25a", mid: "#b5763a", near: "#8a5a2c", motif: "#5c3c1c" },
  { skyTop: "#dfeaf0", skyBottom: "#eef3ee", sun: "#5a86a3", far: "#3d6c80", mid: "#2a4b5c", near: "#1c3743", motif: "#132630" },
  { skyTop: "#e7efe0", skyBottom: "#f4efe0", sun: "#cf9f3b", far: "#5f8150", mid: "#4a6b3f", near: "#35502c", motif: "#22351c" },
  { skyTop: "#e6dced", skyBottom: "#f0e6dc", sun: "#d98b4a", far: "#5f4c74", mid: "#4b3a5e", near: "#362848", motif: "#241833" },
];

const MOTIF_RULES: { motif: Motif; pattern: RegExp }[] = [
  { motif: "dome", pattern: /(temple|heritage|mosque|church|shrine|palace|fort|ruin|monument|tomb|stupa)/ },
  { motif: "spire", pattern: /(tower|view|landmark|cathedral|spire|observatory|skyline)/ },
  { motif: "roofs", pattern: /(market|bazaar|\bshops?\b|street|food|stall|quarter)/ },
  { motif: "lanterns", pattern: /(festival|event|celebration|fair|carnival|parade|dance|music)/ },
  { motif: "path", pattern: /(walk|trek|trail|hike|nature|garden|park|river|bridge|experience|craft|workshop)/ },
];

/**
 * Deterministic djb2-style string hash. Same input always yields the same
 * unsigned 32-bit number, which keeps server and client renders identical.
 */
export function hash(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  }
  return h >>> 0;
}

export function pickMotif(category: string): Motif {
  const c = (category ?? "").toLowerCase();
  for (const rule of MOTIF_RULES) {
    if (rule.pattern.test(c)) return rule.motif;
  }
  return "none";
}

/** Derive every drawing parameter for a place's illustration from its name. */
export function deriveScene(seed: string, category = ""): Scene {
  const h = hash(seed || category || "wayfare");
  return {
    palette: PALETTES[h % PALETTES.length],
    id: `ill-${h.toString(36)}`,
    sunX: 48 + (h % 300),
    sunY: 34 + ((h >> 4) % 22),
    farLift: (h >> 6) % 18,
    midLift: (h >> 9) % 22,
    motif: pickMotif(category),
  };
}
