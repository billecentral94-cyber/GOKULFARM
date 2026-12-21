import { cn } from "@/lib/utils";

// Follows the GOKUL FARMS box artwork: magenta grape mark with a green tendril,
// bold magenta "GOKUL" and widely spaced green "FARMS".
export function GrapeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-[1.95em]", className)}>
      <path
        d="M16 12V7c0-3 2.5-5 5.5-5 2.6 0 4.5 1.8 4.5 4 0 1.8-1.4 3-3 3-1.3 0-2.2-.9-2.2-2"
        fill="none"
        stroke="var(--leaf)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <g fill="var(--magenta-mark, var(--magenta))">
        <circle cx="12.4" cy="14" r="3.1" />
        <circle cx="19.6" cy="14" r="3.1" />
        <circle cx="8.8" cy="20.2" r="3.1" />
        <circle cx="16" cy="20.2" r="3.1" />
        <circle cx="23.2" cy="20.2" r="3.1" />
        <circle cx="12.4" cy="26.4" r="3.1" />
        <circle cx="19.6" cy="26.4" r="3.1" />
      </g>
    </svg>
  );
}

export function Wordmark({
  className,
  onDark = false,
  tagline = false,
}: {
  className?: string;
  /** Brighter magenta for dark backgrounds. */
  onDark?: boolean;
  tagline?: boolean;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-2.5", className)}
      style={onDark ? { ["--magenta-mark" as string]: "var(--magenta-bright)" } : undefined}
    >
      <GrapeMark />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-sans text-[1.35em] font-extrabold tracking-[0.04em]",
            onDark ? "text-magenta-bright" : "text-magenta",
          )}
        >
          GOKUL
        </span>
        <span className="mt-1 font-sans text-[0.62em] font-bold tracking-[0.62em] text-leaf-deep">
          FARMS
        </span>
        {tagline ? (
          <span
            className={cn(
              "mt-2 font-display text-[0.8em] italic",
              onDark ? "text-magenta-bright" : "text-magenta",
            )}
          >
            Cultivating Quality
          </span>
        ) : null}
      </span>
    </span>
  );
}
