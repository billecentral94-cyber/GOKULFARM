// Delivery availability rules. Pure, so the PIN check on the website and the
// server-side order checks (Phase 3) use the same logic.

export type DeliveryRegionStatus = "active" | "upcoming";

export type DeliveryRegion = {
  slug: string;
  name: string;
  state: string;
  /** active = taking orders now; upcoming = announced, not yet taking orders. */
  status: DeliveryRegionStatus;
  /** Short phrase shown after the name, e.g. "our first delivery market". */
  note?: string;
  /** Exact 6-digit PIN codes served. */
  pincodes: string[];
  /** PIN prefixes that belong to this region, e.g. "400". */
  pincodePrefixes?: string[];
  /** Delivery estimate from real operational settings; hidden when unset. */
  deliveryEstimate?: string;
};

export type AvailabilityResult =
  | { status: "invalid" }
  | { status: "serviceable"; pincode: string; region: DeliveryRegion }
  | { status: "upcoming"; pincode: string; region: DeliveryRegion }
  | { status: "not_listed"; pincode: string };

/** Indian PIN codes are 6 digits and never start with 0. Returns null when invalid. */
export function normalizePincode(input: string): string | null {
  const digits = input.replace(/\s/g, "");
  return /^[1-9][0-9]{5}$/.test(digits) ? digits : null;
}

function regionCovers(region: DeliveryRegion, pincode: string): boolean {
  return (
    region.pincodes.includes(pincode) ||
    (region.pincodePrefixes ?? []).some((prefix) => prefix !== "" && pincode.startsWith(prefix))
  );
}

/**
 * A PIN is serviceable only when an active region covers it. An upcoming region
 * never counts as serviceable, even if it covers the PIN.
 */
export function checkDeliveryAvailability(
  input: string,
  regions: DeliveryRegion[],
): AvailabilityResult {
  const pincode = normalizePincode(input);
  if (!pincode) return { status: "invalid" };

  const active = regions.find((r) => r.status === "active" && regionCovers(r, pincode));
  if (active) return { status: "serviceable", pincode, region: active };

  const upcoming = regions.find((r) => r.status === "upcoming" && regionCovers(r, pincode));
  if (upcoming) return { status: "upcoming", pincode, region: upcoming };

  return { status: "not_listed", pincode };
}
