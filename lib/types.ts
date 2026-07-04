export type SectionKey =
  | "attractions"
  | "hiddenGems"
  | "heritage"
  | "experiences"
  | "events";

export interface Place {
  name: string;
  tagline: string;
  description: string;
  category: string;
  bestTime: string;
  insiderTip: string;
}

export interface DiscoveryResult {
  destination: string;
  summary: string;
  attractions: Place[];
  hiddenGems: Place[];
  heritage: Place[];
  experiences: Place[];
  events: Place[];
}

export interface DiscoverRequest {
  destination: string;
  interests: string[];
  style: string;
  days: number;
}

export interface StoryRequest {
  destination: string;
  place: string;
  context: string;
}

export const SECTIONS: { key: SectionKey; label: string; blurb: string }[] = [
  { key: "attractions", label: "Attractions", blurb: "The places worth building a day around." },
  { key: "hiddenGems", label: "Hidden gems", blurb: "Where locals go when the tour buses leave." },
  { key: "heritage", label: "Heritage", blurb: "The history still living in the streets." },
  { key: "experiences", label: "Experiences", blurb: "Do something, don't just look at it." },
  { key: "events", label: "Local events", blurb: "Festivals and gatherings that mark the calendar." },
];
