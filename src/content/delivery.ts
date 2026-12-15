// Delivery regions shown on the public site.
// No city is built into pages or components: everything about where we deliver comes
// from this list. From Phase 2 the same shape is read from the database, where the
// admin activates cities, regions and delivery zones. Only owner-confirmed values go here.

import type { DeliveryRegion } from "@/lib/delivery";

export const deliveryRegions: DeliveryRegion[] = [
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    status: "upcoming",
    note: "our first delivery market",
    // Postal prefix of the Mumbai region. Exact serviceable PIN codes and delivery
    // zones are set by the owner before ordering opens.
    pincodePrefixes: ["400"],
    pincodes: [],
  },
  {
    slug: "pune",
    name: "Pune",
    state: "Maharashtra",
    status: "upcoming",
    // Postal prefix of Pune city. Exact serviceable PIN codes are set by the owner.
    pincodePrefixes: ["411"],
    pincodes: [],
  },
];
