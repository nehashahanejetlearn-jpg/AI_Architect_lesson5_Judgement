import { useState } from "react";
import { ANCHOR_LEVELS, getScoreBand, RUBRIC_LEVELS } from "../data/rubric";

export function RubricSection() {
  const [selectedScore, setSelectedScore] = useState<number>(9);
  const activeLevel =
    RUBRIC_LEVELS.find((item) => item.score === selectedScore) ??
    RUBRIC_LEVELS[8];

  const toneForScore = (score: number) => {
    const band = getScoreBand(score);
    if (band === "strong") return "text-pitch border-pitch/25 bg-pitch-soft";
    if (band === "partial")
      return "text-amber-ref border-amber-ref/25 bg-amber-soft";
    return "text-red-ref border-red-ref/25 bg-red-soft";
  };

  return (
    <section
      id="rubric"
      aria-labelledby="rubric-heading"
      className="border-t border-line py-14"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-ink-muted">
              Evaluation Rubric
            </p>
            <h2
              id="rubric-heading"
              className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              How Mario awards scores from 1 to 10
            </h2>
          </div>
          <p className="max-w-[46ch] text-sm leading-relaxed text-ink-secondary">
            Every verdict uses whole numbers only. Three reference levels anchor
            the scale, and Mario judges intermediate scores fairly between them.
          </p>
        </div>

        {/* 3 Reference Anchor Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ANCHOR_LEVELS.map((anchor) => {
            const band = getScoreBand(anchor.score);
            const scoreColor =
              band === "strong"
                ? "text-pitch"
                : band === "partial"
                  ? "text-amber-ref"
                  : "text-red-ref";

            return (
              <div
                key={anchor.score}
                className="flex flex-col justify-between rounded-lg border border-line bg-surface p-6"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                    <span
                      className={`font-display text-5xl font-bold leading-none tabular-nums ${scoreColor}`}
                    >
                      {anchor.score}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      Reference anchor
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">
                    {anchor.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {anchor.summary}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive 1-10 Scale Guide */}
        <div className="mt-8 rounded-lg border border-line bg-surface p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Explore every whole-number score
              </h3>
              <p className="mt-1 text-sm text-ink-secondary">
                Select any mark from 1 to 10 to see how Mario calibrates scores
                between the three reference levels.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Rubric score selector"
              className="grid grid-cols-5 gap-1.5 sm:grid-cols-10"
            >
              {RUBRIC_LEVELS.map((level) => {
                const isSelected = level.score === selectedScore;
                return (
                  <button
                    key={level.score}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedScore(level.score)}
                    className={`flex min-h-[40px] min-w-[40px] flex-col items-center justify-center rounded-md border font-mono text-sm font-semibold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                      isSelected
                        ? `${toneForScore(level.score)}`
                        : "border-line bg-canvas text-ink-secondary hover:bg-surface-muted hover:text-ink"
                    }`}
                  >
                    {level.score}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            className="mt-6 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-baseline sm:gap-5"
          >
            <div className="shrink-0 font-display text-3xl font-bold tabular-nums text-ink">
              {activeLevel.score} / 10
            </div>
            <div>
              <p className="text-base font-semibold text-ink">
                {activeLevel.label}
                {activeLevel.isAnchor ? " · Reference level" : ""}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {activeLevel.summary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
