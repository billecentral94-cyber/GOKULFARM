import { createFileRoute } from "@tanstack/react-router";

import { FaqList } from "@/components/site/FaqList";
import { PageIntro } from "@/components/site/SectionHeading";

const TITLE = "FAQs — GOKUL FARMS";
const DESCRIPTION =
  "Answers about GOKUL FARMS grapes, 2 kg boxes, locality-based ordering, payment and delivery.";

export const Route = createFileRoute("/faq")({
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
      <PageIntro eyebrow="FAQs" title="Frequently asked questions." />
      <section className="container-site max-w-3xl py-16 md:py-24">
        <FaqList />
      </section>
    </>
  );
}
