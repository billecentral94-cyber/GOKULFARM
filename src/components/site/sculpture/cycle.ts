// The automatic grapes → logo → grapes loop. Pure so the timing rule can be tested.

export type MorphState = "grapes" | "transforming" | "brand" | "returning";

/** Each completed state stays on screen for exactly this long. */
export const GRAPES_HOLD_MS = 2000;
export const LOGO_HOLD_MS = 2000;
/** Each transition between the two states. */
export const TRANSITION_MS = 1100;
export const CYCLE_MS = GRAPES_HOLD_MS + LOGO_HOLD_MS + TRANSITION_MS * 2;

/** State of the loop `elapsedMs` after it started; morph is 0 for grapes and 1 for the logo. */
export function cycleAt(elapsedMs: number): { state: MorphState; morph: number } {
  if (!(elapsedMs > 0)) return { state: "grapes", morph: 0 };
  const t = elapsedMs % CYCLE_MS;
  if (t < GRAPES_HOLD_MS) return { state: "grapes", morph: 0 };
  const out = t - GRAPES_HOLD_MS;
  if (out < TRANSITION_MS) return { state: "transforming", morph: out / TRANSITION_MS };
  const hold = out - TRANSITION_MS;
  if (hold < LOGO_HOLD_MS) return { state: "brand", morph: 1 };
  return { state: "returning", morph: 1 - (hold - LOGO_HOLD_MS) / TRANSITION_MS };
}
