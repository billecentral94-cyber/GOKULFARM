import { createFileRoute } from "@tanstack/react-router";

import { HowItWorks } from "@/components/site/HowItWorks";
import { PageIntro, SectionHeading } from "@/components/site/SectionHeading";

const TITLE = "How it works — GOKUL FARMS";
const DESCRIPTION =
  "How GOKUL FARMS collects orders by locality, ships grapes together from its Nashik farm and delivers each box to your door.";

export const Route = createFileRoute("/how-it-works")({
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
      <PageIntro eyebrow="How it works" title="Farm-direct, one locality at a time.">
        We are not a grocery marketplace. We are one farm sending its own harvest to your home — and
        grouping orders by locality is what makes that possible.
      </PageIntro>
      <section className="container-site py-16 md:py-24">
        <HowItWorks />
      </section>
      <section className="border-t border-border bg-card py-16 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Locality targets" title="Why your neighbours matter.">
            Each locality needs a minimum number of boxes before its deadline. Once the target is
            reached the status changes automatically, and the farm then approves the harvest and
            dispatch for that locality. If a locality does not reach its target, its orders can be
            cancelled and refunded after our review.
          </SectionHeading>
        </div>
      </section>
    </>
  );
}
