import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Sprout, Truck, Users } from "lucide-react";

import farmImg from "@/assets/farm-vineyard.jpg";
import { BoxProduct } from "@/components/site/BoxProduct";
import { ContactDetails } from "@/components/site/ContactDetails";
import { FaqList } from "@/components/site/FaqList";
import { InteractiveBoxInspector } from "@/components/site/InteractiveBoxInspector";
import { RouteJourneyExplorer } from "@/components/site/RouteJourneyExplorer";
import { ScrollLeafCanopyStory } from "@/components/site/ScrollLeafCanopyStory";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Varieties } from "@/components/site/Varieties";
import { ScrollVineyardStory } from "@/components/site/ScrollVineyardStory";
import { Button } from "@/components/ui/button";
import { testimonials } from "@/content/site";

const TITLE = "GOKUL FARMS — From Our Farm to Your Home";
const DESCRIPTION =
  "Fresh grapes from our own Nashik farm, packed in 2 kg boxes and delivered farm-direct to your doorstep. No middlemen.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const pillars = [
  { icon: Sprout, title: "Our own farm", body: "Grown and harvested by GOKUL FARMS in Nashik." },
  { icon: Users, title: "No middlemen", body: "From the farmer straight to your home." },
  { icon: MapPin, title: "Locality orders", body: "Neighbours' orders are grouped together." },
  { icon: Truck, title: "Planned distribution", body: "Shipped together, then to your doorstep." },
];

function Index() {
  return (
    <>
      <ScrollVineyardStory />

      <section id="after-story" className="scroll-mt-16 border-b border-border bg-card">
        <ul className="container-site grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-foreground">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ScrollLeafCanopyStory />

      <section
        id="our-farm"
        className="container-site grid scroll-mt-16 items-center gap-10 py-20 md:grid-cols-2 md:gap-16 md:py-28"
      >
        <div>
          <SectionHeading eyebrow="The farm" title="Grown by us, in the grape country of Nashik.">
            GOKUL FARMS is a grape farm in Nashik, Maharashtra. We tend the crop, harvest the fruit
            and pack every box ourselves. Selling directly to families means the grapes you receive
            come from one known farm — ours.
          </SectionHeading>
          <Button asChild variant="link" className="mt-4 h-auto p-0 text-base text-magenta">
            <Link to="/how-it-works">
              See how farm-direct delivery works <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="reveal overflow-hidden rounded-3xl shadow-soft">
          <img
            src={farmImg}
            alt="Rows of grape crops on our farm in Nashik"
            width={1472}
            height={1104}
            loading="lazy"
            className="aspect-[4/3] size-full object-cover"
          />
        </div>
      </section>

      <section className="border-y border-border bg-card py-20 md:py-28">
        <div className="container-site">
          <InteractiveBoxInspector />
        </div>
      </section>

      <section className="bg-secondary/60 py-20 md:py-28">
        <div className="container-site">
          <SectionHeading eyebrow="How it works" title="From one farm to many neighbourhoods.">
            This is not a regular grocery app. Orders are collected locality by locality, then sent
            from the farm together.
          </SectionHeading>
          <div className="mt-10">
            <RouteJourneyExplorer />
          </div>
        </div>
      </section>

      <section className="container-site py-20 md:py-28">
        <BoxProduct />
      </section>

      <section className="border-y border-border bg-card py-20 md:py-28">
        <div className="container-site">
          <SectionHeading eyebrow="Varieties" title="Grape varieties from our farm." />
          <div className="mt-10">
            <Varieties />
          </div>
        </div>
      </section>

      <section className="container-site py-20 md:py-28">
        <div className="max-w-2xl">
          <SectionHeading eyebrow="Delivery" title="Your locality orders together.">
            Every locality we serve has a box target and an order deadline. As neighbours order, the
            progress bar fills. When the target is reached the locality is confirmed, and we
            schedule its delivery.
          </SectionHeading>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We open one location at a time and add new cities and regions as our network grows.
            Check whether we deliver to your PIN code.
          </p>
          <Button asChild variant="outline" className="mt-6 rounded-full px-6">
            <Link to="/products" hash="box-details">
              Check delivery availability
            </Link>
          </Button>
        </div>
      </section>

      <section className="surface-green py-20 text-primary-foreground md:py-24">
        <div className="container-site max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-leaf uppercase">
            From our customers
          </p>
          {testimonials.length === 0 ? (
            <>
              <h2 className="mt-4 text-3xl leading-tight font-medium md:text-4xl">
                Customer reviews will appear here.
              </h2>
              <p className="mt-4 text-primary-foreground/75">
                We only publish reviews from real GOKUL FARMS customers, so this space fills up
                after our first deliveries.
              </p>
            </>
          ) : (
            <ul className="mt-8 space-y-10">
              {testimonials.map((t) => (
                <li key={t.name + t.locality}>
                  <blockquote className="font-display text-2xl leading-snug">
                    “{t.quote}”
                  </blockquote>
                  <p className="mt-3 text-sm text-primary-foreground/75">
                    {t.name}, {t.locality}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="container-site grid gap-10 py-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-28">
        <div>
          <SectionHeading eyebrow="FAQs" title="Questions, answered." />
          <Button asChild variant="link" className="mt-4 h-auto p-0 text-base text-magenta">
            <Link to="/faq">
              All questions <ArrowRight />
            </Link>
          </Button>
        </div>
        <FaqList limit={4} />
      </section>

      <section className="border-t border-border bg-secondary/60 py-20 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Contact" title="Talk to the farm." />
          <div className="mt-10">
            <ContactDetails />
          </div>
        </div>
      </section>
    </>
  );
}
