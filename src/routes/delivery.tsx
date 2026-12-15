import { createFileRoute } from "@tanstack/react-router";

import { JourneyStages } from "@/components/site/JourneyStages";
import { OrderJourney } from "@/components/site/OrderJourney";
import { PageIntro, SectionHeading } from "@/components/site/SectionHeading";

const TITLE = "Delivery — From the farm to your doorstep | GOKUL FARMS";
const DESCRIPTION =
  "How a GOKUL FARMS grape box travels from our Nashik farm to your doorstep. Check delivery availability for your PIN code.";

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageIntro eyebrow="Delivery" title="From the farm. Through our journey. To your doorstep.">
        Every GOKUL FARMS box begins its journey at our farm. Carefully packed, thoughtfully
        transported and delivered to your doorstep through our planned distribution network.
      </PageIntro>

      <section className="surface-deep py-16 text-primary-foreground md:py-24">
        <div className="container-site">
          <p className="text-xs font-bold tracking-[0.18em] text-leaf uppercase">
            The journey of a box
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl leading-tight font-medium text-balance md:text-4xl">
            Five stages between our vines and your home.
          </h2>
          <div className="mt-12">
            <JourneyStages />
          </div>
        </div>
      </section>

      <section className="container-site grid items-start gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24">
        <SectionHeading eyebrow="Farm to Doorstep Journey" title="See where your box has been.">
          Every order will carry its own journey: the farm it came from, its harvest batch, when it
          was packed and where it is now. We show only what the farm and our delivery partners have
          actually recorded — a step stays blank until it has really happened.
        </SectionHeading>
        <OrderJourney />
      </section>

      <section className="border-t border-border bg-secondary/60 py-16 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Locality targets" title="Each locality orders together.">
            Within a delivery zone, every locality has a box target, an order deadline and an
            expected delivery date. When ordering opens, open localities and their live progress
            will be listed here.
          </SectionHeading>
        </div>
      </section>
    </>
  );
}
