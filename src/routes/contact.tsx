import { createFileRoute } from "@tanstack/react-router";

import { ContactDetails } from "@/components/site/ContactDetails";
import { PageIntro } from "@/components/site/SectionHeading";

const TITLE = "Contact — GOKUL FARMS";
const DESCRIPTION =
  "Get in touch with GOKUL FARMS, a grape farm in Nashik, Maharashtra delivering directly to customers' homes.";

export const Route = createFileRoute("/contact")({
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
      <PageIntro eyebrow="Contact" title="Talk to the farm.">
        Questions about our grapes, your locality or an order? Reach GOKUL FARMS directly.
      </PageIntro>
      <section className="container-site py-16 md:py-24">
        <ContactDetails />
      </section>
    </>
  );
}
