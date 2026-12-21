import { Link } from "@tanstack/react-router";
import { MessageCircle, Package, QrCode, Sprout } from "lucide-react";

import boxImg from "@/assets/grape-box.jpg";
import { Button } from "@/components/ui/button";
import { BOX_WEIGHT_KG, contact, varieties } from "@/content/site";

const ORDER_CHAT_MESSAGE = `Hello GOKUL FARMS, I would like to enquire about ordering a ${BOX_WEIGHT_KG} kg box of Flame grapes.`;

const points = [
  { icon: Sprout, text: "Harvested from our own Nashik farm" },
  { icon: Package, text: `${BOX_WEIGHT_KG} kg of grapes in every branded box` },
  { icon: QrCode, text: "QR code on each box for easy reordering" },
];

export function BoxProduct() {
  const flame = varieties[0];
  const priceLabel = flame?.priceRangeInr
    ? `₹${flame.priceRangeInr[0].toLocaleString("en-IN")}–₹${flame.priceRangeInr[1].toLocaleString("en-IN")}`
    : flame?.pricePerBoxInr !== undefined
      ? `₹${flame.pricePerBoxInr.toLocaleString("en-IN")}`
      : undefined;
  const chatHref = contact.whatsapp
    ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(ORDER_CHAT_MESSAGE)}`
    : undefined;

  return (
    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
      <div className="overflow-hidden rounded-3xl shadow-soft">
        <img
          src={boxImg}
          alt="Freshly harvested red Flame grapes in a box"
          width={1152}
          height={1440}
          loading="lazy"
          className="aspect-[4/5] size-full object-cover"
        />
      </div>
      <div id="box-details" className="scroll-mt-20 sm:scroll-mt-24">
        <p className="eyebrow">The box</p>
        <h2 className="mt-3 text-3xl leading-tight font-medium text-primary md:text-4xl">
          The GOKUL FARMS {BOX_WEIGHT_KG} kg grape box
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          One simple product: a {BOX_WEIGHT_KG} kg box of table grapes, packed at the farm and sent
          straight to your home. Order as many boxes as your household needs.
        </p>
        <ul className="mt-6 space-y-3">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-medium text-foreground">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <Icon className="size-4" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <dl className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Weight</dt>
            <dd className="mt-1 font-display text-xl text-primary">{BOX_WEIGHT_KG} kg per box</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Variety</dt>
            <dd className="mt-1 font-display text-xl text-primary">{flame?.name ?? "Flame"}</dd>
          </div>
          {priceLabel ? (
            <div className="col-span-2 border-t border-border pt-3 sm:col-span-1 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <dt className="text-muted-foreground">Price range</dt>
              <dd className="mt-1 font-display text-xl text-primary">{priceLabel}</dd>
              {flame?.priceNote ? (
                <dd className="mt-0.5 text-xs text-muted-foreground">{flame.priceNote}</dd>
              ) : null}
            </div>
          ) : null}
        </dl>
        <Button asChild className="mt-6 rounded-full px-7" size="lg">
          {chatHref ? (
            <a href={chatHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              Chat with us for ordering
            </a>
          ) : (
            <Link to="/contact">
              <MessageCircle className="size-4" />
              Chat with us for ordering
            </Link>
          )}
        </Button>
      </div>
    </div>
  );
}
