import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import farmCanopyRow from "@/assets/farm-canopy-row.jpg";
import farmHandHarvest from "@/assets/farm-hand-harvest.jpg";
import farmHarvestCrate from "@/assets/farm-harvest-crate.jpg";
import farmPanorama from "@/assets/farm-panorama.jpg";
import farmSunlitBunches from "@/assets/farm-sunlit-bunches.jpg";
import farmTrellisClusters from "@/assets/farm-trellis-clusters.jpg";
import { useMediaQuery } from "@/hooks/use-media-query";

type FarmPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
};

const FARM_PHOTOS: FarmPhoto[] = [
  {
    id: "trellis-clusters",
    src: farmTrellisClusters,
    alt: "Deep red Flame grape clusters hanging along our sunlit Nashik trellis row",
    caption: "Flame Seedless clusters ripening on our Niphad trellis",
    tag: "Vineyard row",
    width: 960,
    height: 1280,
  },
  {
    id: "panorama",
    src: farmPanorama,
    alt: "Golden-hour view across our Nashik vineyard rows toward the Sahyadri hills",
    caption: "Golden hour across our Nashik vineyard block",
    tag: "Our Nashik farm",
    width: 720,
    height: 1280,
  },
  {
    id: "canopy-row",
    src: farmCanopyRow,
    alt: "Overhead grape arbor canopy shading ripening Flame grape rows",
    caption: "Overhead arbor canopy for even shade and airflow",
    tag: "Trellis canopy",
    width: 960,
    height: 1280,
  },
  {
    id: "sunlit-bunches",
    src: farmSunlitBunches,
    alt: "Translucent ruby and amber Flame grapes glowing in morning sunlight",
    caption: "Sunlit bunches checked for uniform ruby colour",
    tag: "Morning light",
    width: 960,
    height: 1280,
  },
  {
    id: "hand-harvest",
    src: farmHandHarvest,
    alt: "Farmer's hand cradling a fresh Flame grape bunch on the vine",
    caption: "Hand-inspected on the vine before morning snipping",
    tag: "Vine inspection",
    width: 960,
    height: 1280,
  },
  {
    id: "harvest-crate",
    src: farmHarvestCrate,
    alt: "Freshly harvested Flame grapes in an orange farm crate topped with green vine leaves",
    caption: "Freshly picked into farm crates right between the rows",
    tag: "Fresh harvest",
    width: 960,
    height: 1280,
  },
];

/**
 * Interactive photo gallery showcasing original photographs from our Nashik farm.
 */
export function FarmPhotoGallery() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FARM_PHOTOS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  const active = FARM_PHOTOS[activeIndex] ?? FARM_PHOTOS[0];

  function step(delta: number) {
    setPaused(true);
    setActiveIndex((prev) => (prev + delta + FARM_PHOTOS.length) % FARM_PHOTOS.length);
  }

  return (
    <div
      className="space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <img
          key={active.id}
          src={active.src}
          alt={active.alt}
          width={active.width}
          height={active.height}
          loading="lazy"
          className="size-full object-cover transition-opacity duration-300"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        />

        <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-sm">
          <Camera className="size-3.5 text-leaf" aria-hidden="true" />
          <span>Real farm photo · {active.tag}</span>
        </div>

        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
          <div>
            <p className="text-[0.68rem] font-bold tracking-wider text-leaf uppercase">
              {activeIndex + 1} / {FARM_PHOTOS.length} · Pimpalgaon (B), Nashik
            </p>
            <p className="mt-0.5 text-sm font-medium leading-snug text-white/95">
              {active.caption}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous farm photo"
              className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next farm photo"
              className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2" role="tablist" aria-label="Original Nashik farm photos">
        {FARM_PHOTOS.map((photo, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={photo.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`View farm photo ${idx + 1}: ${photo.tag}`}
              onClick={() => {
                setPaused(true);
                setActiveIndex(idx);
              }}
              className={`group relative aspect-[3/4] overflow-hidden rounded-xl border transition-all ${
                isCurrent
                  ? "border-magenta ring-2 ring-magenta/40"
                  : "border-border opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={photo.src}
                alt=""
                width={photo.width}
                height={photo.height}
                loading="lazy"
                className="size-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
