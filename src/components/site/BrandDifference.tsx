import boxPhoto from "@/assets/gokul-box-top.jpg.asset.json";
import { differentiators } from "@/content/site";

export function BrandDifference() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="eyebrow">From our vines to your home</p>
        <h2 className="mt-3 text-4xl leading-[1.08] font-medium text-primary text-balance md:text-5xl">
          Not Just Another Box of <em className="text-magenta">Grapes.</em>
        </h2>
        <figure className="reveal mt-8">
          <div className="overflow-hidden rounded-3xl shadow-soft">
            <img
              src={boxPhoto.url}
              alt="The GOKUL FARMS grape box with its magenta and green branding"
              width={1222}
              height={810}
              loading="lazy"
              className="size-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted-foreground">
            Our signature box — an actual GOKUL FARMS box, not a mock-up.
          </figcaption>
        </figure>
      </div>
      <ol className="grid content-start sm:grid-cols-2 sm:gap-x-10">
        {differentiators.map((item, i) => (
          <li key={item.title} className="reveal border-t border-border py-7">
            <span className="font-display text-sm text-magenta">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 text-xl font-medium text-primary">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
