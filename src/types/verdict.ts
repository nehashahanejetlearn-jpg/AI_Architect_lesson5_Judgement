export interface VerdictResult {
  id: string;
  score: number;
  reason: string;
  rawText: string;
  opinion: string;
  evaluatedAt: string;
}

export type ScoreBand = "strong" | "partial" | "low";

export interface ScoreLevelInfo {
  score: number;
  label: string;
  summary: string;
  isAnchor: boolean;
  anchorTitle?: string;
}

export interface SampleOpinion {
  id: string;
  label: string;
  targetHint: string;
  text: string;
}
