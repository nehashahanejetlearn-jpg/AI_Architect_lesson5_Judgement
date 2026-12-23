import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, Send } from "lucide-react";
import { Header } from "./components/Header";
import { HistorySection } from "./components/HistorySection";
import { RubricSection } from "./components/RubricSection";
import { VerdictCard } from "./components/VerdictCard";
import {
  MARIO_PORTRAIT_URL,
  SAMPLE_OPINIONS,
  STADIUM_BANNER_URL,
} from "./data/rubric";
import type { VerdictResult } from "./types/verdict";

const STORAGE_KEY = "marios-verdict-history-v1";
const MAX_OPINION_LENGTH = 1500;
const EMPTY_MESSAGE = "Please enter your soccer opinion before submitting.";

function loadStoredHistory(): VerdictResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is VerdictResult =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.score === "number" &&
        typeof item.reason === "string" &&
        typeof item.rawText === "string" &&
        typeof item.opinion === "string" &&
        typeof item.evaluatedAt === "string"
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [opinion, setOpinion] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeVerdict, setActiveVerdict] = useState<VerdictResult | null>(null);
  const [history, setHistory] = useState<VerdictResult[]>(() =>
    loadStoredHistory()
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [portraitImgFailed, setPortraitImgFailed] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 25)));
    } catch {
      // Ignore storage quota issues gracefully.
    }
  }, [history]);

  const focusSubmissionBox = () => {
    const el = document.getElementById("judge");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 180);
  };

  const evaluateOpinion = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    setApiError(null);

    if (!trimmed) {
      setValidationError(EMPTY_MESSAGE);
      textareaRef.current?.focus();
      return;
    }

    if (trimmed.length > MAX_OPINION_LENGTH) {
      setValidationError(
        `Please keep your soccer opinion under ${MAX_OPINION_LENGTH} characters.`
      );
      return;
    }

    setValidationError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opinion: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        score?: number;
        reason?: string;
        rawText?: string;
        opinion?: string;
        evaluatedAt?: string;
        error?: string;
        code?: string;
      } | null;

      if (!response.ok) {
        if (data?.code === "EMPTY_OPINION") {
          setValidationError(data.error || EMPTY_MESSAGE);
          return;
        }
        setApiError(
          data?.error ||
            "Mario ran into an error while evaluating your opinion. Please try again."
        );
        return;
      }

      if (
        !data ||
        typeof data.score !== "number" ||
        !Number.isInteger(data.score) ||
        typeof data.reason !== "string" ||
        typeof data.rawText !== "string"
      ) {
        setApiError(
          "Received an unexpected response format from the server. Please try again."
        );
        return;
      }

      const verdict: VerdictResult = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        score: data.score,
        reason: data.reason,
        rawText: data.rawText,
        opinion: data.opinion || trimmed,
        evaluatedAt: data.evaluatedAt || new Date().toISOString(),
      };

      setActiveVerdict(verdict);
      setHistory((prev) => [verdict, ...prev.slice(0, 24)]);
    } catch {
      setApiError(
        "Could not reach the server. Check your connection and try submitting again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void evaluateOpinion(opinion);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !isLoading) {
      event.preventDefault();
      void evaluateOpinion(opinion);
    }
  };

  const handleUseSample = (text: string) => {
    setOpinion(text);
    setValidationError(null);
    setApiError(null);
    textareaRef.current?.focus();
  };

  const handleClearInput = () => {
    setOpinion("");
    setValidationError(null);
    setApiError(null);
    textareaRef.current?.focus();
  };

  const handleSelectHistory = (item: VerdictResult) => {
    setActiveVerdict(item);
    setApiError(null);
    setValidationError(null);
    const judgeEl = document.getElementById("judge");
    judgeEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveVerdict(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink">
      <Header onNewOpinion={focusSubmissionBox} />

      <main>
        {/* Editorial Matchday Hero */}
        <section className="mx-auto max-w-[1180px] px-6 pt-8 pb-8">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Stadium backdrop with clear headline */}
            <div className="relative flex min-h-[290px] flex-col justify-end overflow-hidden rounded-lg border border-line bg-ink lg:col-span-8 lg:min-h-[340px]">
              {!heroImgFailed ? (
                <img
                  src={STADIUM_BANNER_URL}
                  alt="Football stadium pitch viewed from the commentator press box"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#0f3d2a] via-[#13261d] to-[#0a1410]"
                />
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
              />

              <div className="relative z-10 p-6 sm:p-9">
                <p className="text-xs font-semibold text-white/85">
                  Press Box Opinion Desk · Scores 1 to 10
                </p>
                <h1 className="mt-2 max-w-[18ch] font-display text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl">
                  Bring your soccer take. Mario calls the score.
                </h1>
                <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-white/85 sm:text-base">
                  Share any football opinion and Mario grades the strength of
                  your reasoning from 1 to 10 in exactly two sharp sentences.
                </p>
              </div>
            </div>

            {/* Mario commentator profile card */}
            <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface lg:col-span-4">
              <div className="relative h-52 w-full overflow-hidden bg-surface-muted lg:h-56">
                {!portraitImgFailed ? (
                  <img
                    src={MARIO_PORTRAIT_URL}
                    alt="Portrait of Mario, commentator and AI soccer judge"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitImgFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-pitch-soft font-display text-5xl font-bold text-pitch">
                    Mario
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                    Mario
                  </h2>
                  <p className="text-xs font-medium text-ink-muted">
                    Football commentator · Impartial judge
                  </p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  Lively matchday commentary with strict fairness: Mario judges
                  only the quality of your claim and reasons, never the person
                  submitting it.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Primary Judging Workspace */}
        <section
          id="judge"
          aria-labelledby="judge-heading"
          className="mx-auto max-w-[1180px] px-6 pb-14 scroll-mt-20"
        >
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Opinion Input Desk */}
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-6 sm:p-8 lg:col-span-5">
              <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col">
                <div className="flex items-baseline justify-between gap-4">
                  <label
                    htmlFor="soccer-opinion"
                    className="font-display text-3xl font-bold tracking-tight text-ink"
                  >
                    <span id="judge-heading">Your soccer opinion</span>
                  </label>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      opinion.length > MAX_OPINION_LENGTH
                        ? "text-red-ref"
                        : "text-ink-muted"
                    }`}
                  >
                    {opinion.length} / {MAX_OPINION_LENGTH}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-ink-secondary">
                  State a clear claim and back it up with specific football
                  reasons for a higher score.
                </p>

                <textarea
                  ref={textareaRef}
                  id="soccer-opinion"
                  name="opinion"
                  rows={6}
                  value={opinion}
                  onChange={(e) => {
                    setOpinion(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Example: High-pressing teams win more trophies because they win the ball close to goal and disrupt rival buildup..."
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={
                    validationError ? "opinion-error" : "opinion-hint"
                  }
                  className={`mt-4 w-full flex-1 resize-y rounded-md border bg-canvas p-4 text-base leading-relaxed text-ink placeholder:text-ink-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                    validationError ? "border-red-ref" : "border-line"
                  }`}
                />

                {validationError ? (
                  <p
                    id="opinion-error"
                    role="alert"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-red-ref"
                  >
                    <AlertCircle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    {validationError}
                  </p>
                ) : (
                  <p id="opinion-hint" className="mt-2.5 text-xs text-ink-muted">
                    Press Ctrl+Enter (or Cmd+Enter) to submit quickly.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-pitch px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pitch-hover disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {isLoading ? "Scoring opinion…" : "Submit to Mario"}
                  </button>

                  <button
                    type="button"
                    onClick={handleClearInput}
                    disabled={isLoading && !opinion}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-line bg-canvas px-4 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
                  >
                    Clear
                  </button>
                </div>

                {/* Quick sample opinions */}
                <div className="mt-6 border-t border-line pt-4">
                  <p className="text-xs font-semibold text-ink-muted">
                    Try an example opinion
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SAMPLE_OPINIONS.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleUseSample(sample.text)}
                        className="rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-pitch/50 hover:bg-pitch-soft/50 hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
                        title={sample.targetHint}
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            {/* Prominent Verdict Output */}
            <div className="lg:col-span-7">
              <VerdictCard
                verdict={activeVerdict}
                isLoading={isLoading}
                error={apiError}
                onRetry={() => void evaluateOpinion(opinion)}
              />
            </div>
          </div>
        </section>

        <RubricSection />

        <HistorySection
          items={history}
          activeId={activeVerdict?.id ?? null}
          onSelect={handleSelectHistory}
          onClear={handleClearHistory}
        />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-3 px-6 py-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            Mario&apos;s Verdict · Soccer opinions evaluated strictly on the
            strength of the argument.
          </p>
          <div className="flex items-center gap-5">
            <a
              href="#rubric"
              className="transition-colors hover:text-ink hover:underline underline-offset-4 whitespace-nowrap"
            >
              Rubric
            </a>
            <a
              href="#top"
              className="transition-colors hover:text-ink hover:underline underline-offset-4 whitespace-nowrap"
            >
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
