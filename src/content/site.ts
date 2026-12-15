// Brand content for the Phase 1 website.
// Nothing here may be invented: prices, varieties, certifications, testimonials and
// contact details stay empty until the business owner supplies them. From Phase 2
// products and localities are read from the database instead of this file.

export const BOX_WEIGHT_KG = 2;

export type Variety = {
  slug: string;
  name: string;
  description: string;
  pricePerBoxInr?: number;
  priceRangeInr?: readonly [number, number];
  priceNote?: string;
  available: boolean;
  harvestNote?: string;
  image?: string;
};

/** Grape varieties confirmed by the owner. */
export const varieties: Variety[] = [
  {
    slug: "flame",
    name: "Flame",
    description: "Our red grape variety, grown and harvested on the GOKUL FARMS vines in Nashik.",
    priceRangeInr: [400, 500],
    priceNote: "As per market rates",
    available: false,
  },
];

export type Testimonial = { quote: string; name: string; locality: string };

/** Real customer reviews only. Empty until the first deliveries. */
export const testimonials: Testimonial[] = [];

export const contact: { phone?: string; whatsapp?: string; email?: string } = {
  phone: "+91 77688 53053",
  whatsapp: "917768853053",
  email: "GokulFarms86@gmail.com",
};

/** As printed on the GOKUL FARMS box. */
export const farmOrigin = "GOKUL FARMS, Pimpalgaon (B), Niphad, Nashik";

export const BRAND_LINE = "From Our Vines to Your Home.";

/** The physical journey of a box, shown on the Delivery page. */
export const journeyStages = [
  { title: "Harvest", body: "Grapes are harvested at our farm." },
  { title: "Carefully packed", body: "Every order is packed in our signature 2 kg box." },
  {
    title: "The journey",
    body: "Consolidated shipments travel from the farm to their destination.",
  },
  {
    title: "Local distribution",
    body: "Orders are organised by delivery zones and assigned to local delivery partners.",
  },
  {
    title: "At your doorstep",
    body: "Customers receive their grapes at their registered delivery address.",
  },
] as const;

export const differentiators = [
  {
    title: "Our own farm produce",
    body: "Every grape in the box is grown on GOKUL FARMS vines in Nashik.",
  },
  {
    title: "Direct farm-to-customer sourcing",
    body: "No traders or wholesalers stand between the farm and your home.",
  },
  {
    title: "Signature 2 kg packaging",
    body: "Each order is packed at the farm in our branded 2 kg box.",
  },
  {
    title: "Seasonal availability",
    body: "Grapes are a seasonal fruit. We sell when our own harvest is ready.",
  },
  {
    title: "Planned and organised distribution",
    body: "Orders are grouped by delivery zone and travel together from the farm.",
  },
  {
    title: "Transparent order journey",
    body: "Follow your box from farm origin to doorstep, using verified information only.",
  },
] as const;

export const steps = [
  {
    title: "Scan or visit",
    body: "Scan the QR code on a GOKUL FARMS box, or open this website, and choose your grapes.",
  },
  {
    title: "Order for your locality",
    body: "Pick the number of 2 kg boxes and your locality. Your order joins your neighbours' orders.",
  },
  {
    title: "Locality reaches its target",
    body: "Each locality has a box target and a deadline. When the target is met, we confirm the harvest for that locality.",
  },
  {
    title: "From the farm, together",
    body: "Boxes travel from our farm to your city as one consolidated shipment, keeping transport efficient.",
  },
  {
    title: "Delivered to your door",
    body: "A delivery partner brings your boxes from the local distribution point to your address.",
  },
] as const;

export const faqs = [
  {
    q: "Where do the grapes come from?",
    a: "From our own farm in Nashik, Maharashtra. GOKUL FARMS grows, harvests and packs the grapes — there is no trader or wholesaler in between.",
  },
  {
    q: "How are the grapes packed?",
    a: "In branded GOKUL FARMS boxes of 2 kg each. Every box carries a QR code that brings you back to this website to reorder.",
  },
  {
    q: "Why do orders depend on my locality?",
    a: "We send grapes from our Nashik farm in consolidated shipments. Orders are grouped by locality, and a locality's delivery is scheduled once its total orders reach the required number of boxes.",
  },
  {
    q: "What happens if my locality does not reach its target?",
    a: "If a locality does not reach its target before the deadline, the orders for that locality can be cancelled and refunded. Every such cancellation is reviewed and approved by us.",
  },
  {
    q: "Where do you deliver?",
    a: "We deliver to selected locations and open new cities and regions as our distribution network grows. You can check your PIN code on the Delivery page.",
  },
  {
    q: "How do I pay?",
    a: "Online payment will be available when ordering opens. An order is confirmed only after the payment has been verified.",
  },
  {
    q: "Who delivers my boxes?",
    a: "After the consolidated shipment reaches your city, individual orders are handed to a local delivery partner who brings them to your address.",
  },
] as const;

export type NavItem = {
  to: "/" | "/products" | "/how-it-works" | "/delivery" | "/faq" | "/contact";
  /** Section anchor on the target page. */
  hash?: string;
  label: string;
};

export const nav: NavItem[] = [
  { to: "/products", label: "Our Grapes" },
  { to: "/", hash: "our-farm", label: "Our Farm" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/delivery", label: "Delivery" },
  { to: "/faq", label: "FAQs" },
  { to: "/contact", label: "Contact" },
];
