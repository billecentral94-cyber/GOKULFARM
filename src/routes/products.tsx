import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";

import { BoxProduct } from "@/components/site/BoxProduct";
import { PageIntro, SectionHeading } from "@/components/site/SectionHeading";
import { Varieties } from "@/components/site/Varieties";

const TITLE = "Our grapes — GOKUL FARMS 2 kg box";
const DESCRIPTION =
  "The GOKUL FARMS 2 kg grape box and this season's varieties, grown on our own farm in Nashik.";

export const Route = createFileRoute("/products")({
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
  const hash = useLocation({ select: (location) => location.hash });

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <>
      <PageIntro eyebrow="Our grapes" title="One box. Two kilos. Straight from our vines.">
        Every order is made of GOKUL FARMS 2 kg boxes. Varieties, prices and harvest dates are
        published by the farm each season.
      </PageIntro>
      <section id="box" className="container-site scroll-mt-20 py-16 md:py-24">
        <BoxProduct />
      </section>
      <section className="border-t border-border bg-card py-16 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow="Varieties" title="Available grape varieties." />
          <div className="mt-10">
            <Varieties />
          </div>
        </div>
      </section>
    </>
  );
}
