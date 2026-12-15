// Locality bulk-order rules. Kept pure so the same logic is reused by the UI now
// and by the server-side order engine in Phase 3.

export type LocalityOrderStatus = "collecting" | "target_reached";

/** Share of the locality's required boxes already ordered, as a whole percent (0–100). */
export function localityProgressPercent(currentBoxes: number, requiredBoxes: number): number {
  if (!Number.isFinite(currentBoxes) || !Number.isFinite(requiredBoxes) || requiredBoxes <= 0) {
    return 0;
  }
  const percent = Math.floor((Math.max(0, currentBoxes) / requiredBoxes) * 100);
  return Math.min(100, percent);
}

/**
 * Status flips automatically once the configured threshold is reached.
 * It never moves to dispatch on its own: dispatch needs admin approval.
 */
export function localityOrderStatus(
  currentBoxes: number,
  requiredBoxes: number,
): LocalityOrderStatus {
  return requiredBoxes > 0 && currentBoxes >= requiredBoxes ? "target_reached" : "collecting";
}

export const LOCALITY_STATUS_LABEL: Record<LocalityOrderStatus, string> = {
  collecting: "Collecting orders",
  target_reached: "Target reached — awaiting dispatch approval",
};
