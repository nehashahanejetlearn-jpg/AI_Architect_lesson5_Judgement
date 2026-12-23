import { useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Loader2,
  Scale,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  getScoreBand,
  getScoreBandLabel,
  MARIO_PORTRAIT_URL,
} from "../data/rubric";
import type { VerdictResult } from "../types/verdict";

interface VerdictCardProps {
  verdict: VerdictResult | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const SCALE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ANCHORS = new Set([2, 5, 9]);

function MarioAvatar() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-line bg-pitch-soft text-pitch font-display text-xl font-bold">
        M
      </div>
    );
  }

  return (
    <img
      src={MARIO_PORTRAIT_URL}
      alt="Mario, football commentator and opinion judge"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-md border border-line object-cover object-top"
    />
  );
}

export function VerdictCard({
  verdict,
  isLoading,
  error,
  onRetry,
}: VerdictCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!verdict) return;
    try {
      await navigator.clipboard.writeText(verdict.rawText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex h-full min-h-[380px] flex-col justify-between rounded-lg border border-line bg-surface p-6 sm:p-8"
      >
        <div className="flex items-center gap-4">
          <MarioAvatar />
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-ink">
              Mario is reviewing the replay
            </p>
            <p className="text-sm text-ink-secondary">
              Checking claim clarity, supporting reasons, and rubric anchors.
            </p>
          </div>
        </div>

        <div className="my-10 flex flex-col items-center justify-center gap-4 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-pitch"
            aria-hidden="true"
          />
          <p className="max-w-sm text-sm text-ink-muted">
            Evaluating only the quality of the soccer argument — your verdict
            will appear here in a moment.
          </p>
        </div>

        <div className="border-t border-line pt-4 text-xs text-ink-muted">
          Output format · Whole-number score (1–10) · Exactly two sentences
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex h-full min-h-[380px] flex-col justify-between rounded-lg border border-red-ref/30 bg-surface p-6 sm:p-8"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-red-ref">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Evaluation error
          </div>
          <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
            Could not get Mario&apos;s verdict
          </h3>
          <p className="max-w-[60ch] text-base leading-relaxed text-ink-secondary">
            {error}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <span className="text-xs text-ink-muted">
            Your submitted text is still in the box on the left.
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[40px] items-center rounded-md border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!verdict) {
    return (
      <div className="flex h-full min-h-[380px] flex-col justify-between rounded-lg border border-line bg-surface p-6 sm:p-8">
        <div>
          <div className="flex items-center gap-4">
            <MarioAvatar />
            <div>
              <p className="text-xs font-medium text-ink-muted">
                Official Verdict Desk
              </p>
              <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
                Waiting for kickoff
              </h3>
            </div>
          </div>

          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-ink-secondary">
            Submit any soccer opinion on the left. Mario will score the strength
            of the argument from 1 to 10 using the rubric reference levels and
            explain the call in exactly two complete sentences.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <div className="rounded-md border border-line bg-canvas p-5 font-mono text-sm text-ink-secondary">
            <p>
              <span className="font-semibold text-ink">SCORE:</span> [Whole
              number from 1 to 10]
            </p>
            <p className="mt-3">
              <span className="font-semibold text-ink">REASON:</span> [Exactly
              two sentences explaining the score.]
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span>Reference anchors</span>
            <span aria-hidden="true">·</span>
            <span>9 marks (2+ specific reasons)</span>
            <span aria-hidden="true">·</span>
            <span>5 marks (1 limited reason)</span>
            <span aria-hidden="true">·</span>
            <span>2 marks (unsupported or contradictory)</span>
          </div>
        </div>
      </div>
    );
  }

  const band = getScoreBand(verdict.score);
  const bandLabel = getScoreBandLabel(verdict.score);

  const toneClasses =
    band === "strong"
      ? {
          text: "text-pitch",
          surface: "bg-pitch-soft",
          activeBar: "bg-pitch text-white",
          border: "border-pitch/25",
          Icon: Award,
        }
      : band === "partial"
        ? {
            text: "text-amber-ref",
            surface: "bg-amber-soft",
            activeBar: "bg-amber-ref text-white",
            border: "border-amber-ref/25",
            Icon: TrendingUp,
          }
        : {
            text: "text-red-ref",
            surface: "bg-red-soft",
            activeBar: "bg-red-ref text-white",
            border: "border-red-ref/25",
            Icon: ShieldAlert,
          };

  const BandIcon = toneClasses.Icon;

  const formattedTime = new Date(verdict.evaluatedAt).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <article
      aria-live="polite"
      className="flex h-full min-h-[380px] flex-col justify-between rounded-lg border border-line bg-surface p-6 sm:p-8"
    >
      <div>
        {/* Top scoreboard header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-4">
            <MarioAvatar />
            <div>
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${toneClasses.text}`}
              >
                <BandIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{bandLabel}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <span>Mario&apos;s Official Verdict</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formattedTime}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-pitch" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy verdict
              </>
            )}
          </button>
        </div>

        {/* Prominent SCORE display */}
        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-ink-muted">
              SCORE:
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`font-display text-7xl font-bold leading-none tabular-nums ${toneClasses.text}`}
              >
                {verdict.score}
              </span>
              <span className="font-mono text-lg font-medium text-ink-muted tabular-nums">
                / 10
              </span>
            </div>
          </div>

          {/* 1-10 Score Scale Strip with reference anchor markers */}
          <div className="w-full sm:max-w-[330px]">
            <div
              className="grid grid-cols-10 gap-1"
              aria-label={`Score ${verdict.score} out of 10`}
            >
              {SCALE_NUMBERS.map((num) => {
                const isSelected = num === verdict.score;
                const isFilled = num < verdict.score;
                const isAnchor = ANCHORS.has(num);

                return (
                  <div key={num} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-9 w-full items-center justify-center rounded font-mono text-xs font-semibold tabular-nums transition-colors ${
                        isSelected
                          ? `${toneClasses.activeBar}`
                          : isFilled
                            ? `${toneClasses.surface} ${toneClasses.text}`
                            : "bg-canvas text-ink-muted border border-line/80"
                      }`}
                    >
                      {num}
                    </div>
                    <span className="h-3 text-[10px] font-medium text-ink-muted">
                      {isAnchor ? "Ref" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Prominent REASON display (strictly two sentences) */}
        <div
          className={`mt-6 rounded-md border p-5 ${toneClasses.border} ${toneClasses.surface}/60`}
        >
          <p className="font-mono text-xs font-semibold tracking-wider text-ink">
            REASON:
          </p>
          <p className="mt-2 text-base leading-relaxed text-ink sm:text-[17px]">
            {verdict.reason}
          </p>
        </div>
      </div>

      {/* Evaluated opinion quote */}
      <div className="mt-6 border-t border-line pt-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Evaluated soccer opinion</span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          &ldquo;{verdict.opinion}&rdquo;
        </p>
      </div>
    </article>
  );
}
