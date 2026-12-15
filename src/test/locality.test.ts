import { describe, expect, it } from "vitest";

import { localityOrderStatus, localityProgressPercent } from "@/lib/locality";

describe("locality bulk-order rules", () => {
  it("shows 75% and 'collecting' for 75 of 100 required boxes", () => {
    expect(localityProgressPercent(75, 100)).toBe(75);
    expect(localityOrderStatus(75, 100)).toBe("collecting");
  });

  it("changes status automatically when the threshold is reached", () => {
    expect(localityOrderStatus(99, 100)).toBe("collecting");
    expect(localityOrderStatus(100, 100)).toBe("target_reached");
    expect(localityOrderStatus(130, 100)).toBe("target_reached");
  });

  it("caps progress at 100% and handles a missing threshold", () => {
    expect(localityProgressPercent(130, 100)).toBe(100);
    expect(localityProgressPercent(10, 0)).toBe(0);
    expect(localityOrderStatus(10, 0)).toBe("collecting");
  });
});
