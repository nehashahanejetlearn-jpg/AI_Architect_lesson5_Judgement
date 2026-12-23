import { PenLine } from "lucide-react";

interface HeaderProps {
  onNewOpinion: () => void;
}

export function Header({ onNewOpinion }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#top"
          className="font-display text-2xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch rounded-sm"
        >
          Mario&apos;s Verdict
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
        >
          <a
            href="#judge"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-ink hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch rounded-sm"
          >
            Judge
          </a>
          <a
            href="#rubric"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-ink hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch rounded-sm"
          >
            Rubric
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-ink hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch rounded-sm"
          >
            History
          </a>
        </nav>

        <button
          type="button"
          onClick={onNewOpinion}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-pitch px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-pitch-hover whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
          New opinion
        </button>
      </div>
    </header>
  );
}
