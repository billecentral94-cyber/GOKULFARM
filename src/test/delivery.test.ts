import { describe, expect, it } from "vitest";

import { checkDeliveryAvailability, normalizePincode, type DeliveryRegion } from "@/lib/delivery";

const regions: DeliveryRegion[] = [
  { slug: "a", name: "Active City", state: "MH", status: "active", pincodes: ["411001"] },
  {
    slug: "u",
    name: "Upcoming City",
    state: "MH",
    status: "upcoming",
    pincodes: [],
    pincodePrefixes: ["400"],
  },
];

describe("PIN code rule", () => {
  it("accepts 6-digit PIN codes and ignores spaces", () => {
    expect(normalizePincode("400 053")).toBe("400053");
  });
  it("rejects short, non-numeric and 0-leading PIN codes", () => {
    expect(normalizePincode("40005")).toBeNull();
    expect(normalizePincode("4000a3")).toBeNull();
    expect(normalizePincode("012345")).toBeNull();
  });
});

describe("delivery availability", () => {
  it("is serviceable only when an active region covers the PIN", () => {
    expect(checkDeliveryAvailability("411001", regions)).toMatchObject({
      status: "serviceable",
      region: { slug: "a" },
    });
  });
  it("reports an upcoming region as upcoming, never serviceable", () => {
    expect(checkDeliveryAvailability("400053", regions)).toMatchObject({
      status: "upcoming",
      region: { slug: "u" },
    });
  });
  it("reports PIN codes outside every region as not listed", () => {
    expect(checkDeliveryAvailability("560001", regions).status).toBe("not_listed");
  });
  it("reports an invalid PIN as invalid", () => {
    expect(checkDeliveryAvailability("123", regions).status).toBe("invalid");
  });
});
