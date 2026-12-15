import { Link } from "@tanstack/react-router";

import { nav } from "@/content/site";

import { Wordmark } from "./Wordmark";

export function SiteFooter() {
  return (
    <footer className="surface-deep text-primary-foreground">
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark className="text-xl" onDark tagline />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
            Grapes grown on our own farm in Nashik, packed in 2 kg boxes and delivered directly to
            your home.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-3 text-sm">
          <p className="text-xs font-bold tracking-[0.18em] text-primary-foreground/60 uppercase">
            Explore
          </p>
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              {...(item.hash ? { hash: item.hash } : {})}
              className="text-primary-foreground/85 transition-colors hover:text-primary-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-3 text-sm text-primary-foreground/85">
          <p className="text-xs font-bold tracking-[0.18em] text-primary-foreground/60 uppercase">
            Farm
          </p>
          <p>Nashik, Maharashtra</p>
          <p>From our vines to your home</p>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="container-site py-5 text-xs text-primary-foreground/60">
          © GOKUL FARMS · Cultivating Quality · Farm-direct grapes from Nashik.
        </p>
      </div>
    </footer>
  );
}
