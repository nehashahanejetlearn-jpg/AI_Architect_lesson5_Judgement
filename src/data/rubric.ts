import type { SampleOpinion, ScoreBand, ScoreLevelInfo } from "../types/verdict";

export const MARIO_PORTRAIT_URL =
  "/src/assets/images/mario_commentator_portrait_1798006675198.jpg";

export const STADIUM_BANNER_URL =
  "/src/assets/images/stadium_press_box_1798006676341.jpg";

export const RUBRIC_LEVELS: ScoreLevelInfo[] = [
  {
    score: 1,
    label: "No valid argument",
    summary:
      "Completely incoherent, off-topic, or self-defeating text with no usable soccer claim or reasoning.",
    isAnchor: false,
  },
  {
    score: 2,
    label: "Unsupported or contradictory",
    summary:
      "An unsupported claim with no real reason behind it, or an opinion that contradicts itself.",
    isAnchor: true,
    anchorTitle: "Reference Level · 2 Marks",
  },
  {
    score: 3,
    label: "Bare assertion",
    summary:
      "A recognizable soccer opinion supported only by broad exaggeration, pure preference, or filler.",
    isAnchor: false,
  },
  {
    score: 4,
    label: "Very thin backing",
    summary:
      "A clear claim paired with a vague, circular, or barely connected reason that does little work.",
    isAnchor: false,
  },
  {
    score: 5,
    label: "One limited reason",
    summary: "A reasonable opinion supported by one limited or general reason.",
    isAnchor: true,
    anchorTitle: "Reference Level · 5 Marks",
  },
  {
    score: 6,
    label: "One solid reason",
    summary:
      "A reasonable claim backed by one clear, relevant reason, though missing a second supporting point.",
    isAnchor: false,
  },
  {
    score: 7,
    label: "Developing case",
    summary:
      "A clear claim backed by one strong, specific reason plus a partial or more general second point.",
    isAnchor: false,
  },
  {
    score: 8,
    label: "Two solid reasons",
    summary:
      "A clear claim supported by two relevant reasons, though slightly less sharp or specific than a 9.",
    isAnchor: false,
  },
  {
    score: 9,
    label: "Two specific reasons",
    summary: "A clear claim supported by at least two specific reasons.",
    isAnchor: true,
    anchorTitle: "Reference Level · 9 Marks",
  },
  {
    score: 10,
    label: "Compelling complete case",
    summary:
      "A sharp, unambiguous claim backed by multiple distinct, concrete football reasons that directly reinforce it.",
    isAnchor: false,
  },
];

export const ANCHOR_LEVELS = RUBRIC_LEVELS.filter((level) => level.isAnchor).sort(
  (a, b) => b.score - a.score
);

export const SAMPLE_OPINIONS: SampleOpinion[] = [
  {
    id: "strong",
    label: "Strong case",
    targetHint: "Two specific reasons",
    text: "High-pressing systems win more league titles than sit-back counterattacking teams because they force turnovers closer to the opponent's goal, which creates higher-quality shots, and they also limit how much time rival defenders get to organize their shape.",
  },
  {
    id: "limited",
    label: "Limited take",
    targetHint: "One general reason",
    text: "The Champions League is the best club competition in the world because the matches are always really exciting to watch.",
  },
  {
    id: "contradictory",
    label: "Contradictory claim",
    targetHint: "Self-contradiction",
    text: "VAR has completely ruined football and should never be used again, yet referees must rely on video replays for every single throw-in and foul so matches are fairer.",
  },
];

export function getScoreBand(score: number): ScoreBand {
  if (score >= 8) return "strong";
  if (score >= 5) return "partial";
  return "low";
}

export function getScoreBandLabel(score: number): string {
  if (score >= 9) return "Strong argument";
  if (score >= 8) return "Well-supported claim";
  if (score >= 6) return "Developing argument";
  if (score === 5) return "Limited support";
  if (score >= 3) return "Thin backing";
  return "Unsupported claim";
}
