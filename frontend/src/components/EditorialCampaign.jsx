import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { assets } from "@/assets";
import { Spotlight } from "@/components/aceternity";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";

const CAMPAIGN_LOOKS = [
  {
    id: "denim",
    index: "01",
    label: "Denim Edit",
    kicker: "Editorial Focus — Look 01",
    headlineStart: "Dressed with",
    headlineAccent: "quiet confidence.",
    body: "Runway Era pairs relaxed denim, clean tailoring, and versatile essentials made for effortless everyday presence.",
    primaryCta: { label: "Shop Women", to: "/collection?category=Women" },
    secondaryCta: { label: "Explore Bottomwear", to: "/collection?type=Bottomwear" },
    mainImage: assets.hero2,
    mainAlt: "Runway Era editorial denim portrait in warm ochre chair",
    insetImage: assets.pimg,
    insetAlt: "Light-wash denim jacket detail",
    insetLabel: "Studio Denim",
  },
  {
    id: "street",
    index: "02",
    label: "Street Layers",
    kicker: "Editorial Focus — Look 02",
    headlineStart: "Built for",
    headlineAccent: "bold movement.",
    body: "Expressive graphics, relaxed silhouettes, and layered outerwear shaped around personal style and comfort.",
    primaryCta: { label: "Shop Topwear", to: "/collection?type=Topwear" },
    secondaryCta: { label: "Shop Men", to: "/collection?category=Men" },
    mainImage: assets.hero1,
    mainAlt: "Runway Era streetwear lookbook duo",
    insetImage: assets.pimg2,
    insetAlt: "Navy cotton graphic tee studio shot",
    insetLabel: "Graphic Essential",
  },
];

function EditorialCampaign() {
  const [activeLook, setActiveLook] = useState(0);
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  const insetY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  const look = CAMPAIGN_LOOKS[activeLook];

  return (
    <section
      id="editorial-campaign"
      ref={sectionRef}
      className="grid grid-cols-1 lg:grid-cols-2 border-y border-border-strong bg-surface-inverse text-foreground-inverse overflow-hidden"
    >
      {/* Left Narrative Panel */}
      <div className="relative flex flex-col justify-between px-6 py-14 sm:px-12 sm:py-20 lg:px-16 xl:px-24">
        <Spotlight
          className="-top-24 -left-16 md:-top-32 md:-left-20"
          fill="#e7dfd3"
        />

        {/* Top Look Switcher */}
        <div className="relative z-10 flex items-center gap-5 border-b border-white/15 pb-4">
          {CAMPAIGN_LOOKS.map((item, idx) => {
            const active = idx === activeLook;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveLook(idx)}
                aria-pressed={active}
                className={`relative pb-1 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  active ? "text-white font-semibold" : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <span className="font-display mr-1.5 text-[#cbb69b]">{item.index}</span>
                {item.label}
                {active && (
                  <motion.span
                    layoutId="campaign-look-underline"
                    transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                    className="absolute right-0 -bottom-[17px] left-0 h-[2px] bg-[#cbb69b]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Copy */}
        <div className="relative z-10 my-12 max-w-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={look.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: EASE_EDITORIAL }}
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#cbb69b]">
                {look.kicker}
              </p>
              <h2 className="font-display mt-4 text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-white">
                {look.headlineStart}{" "}
                <span className="text-[#d9c5aa]">{look.headlineAccent}</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-neutral-300">
                {look.body}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={look.primaryCta.to}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-white bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-neutral-900 transition-colors hover:bg-neutral-200"
                >
                  {look.primaryCta.label}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={look.secondaryCta.to}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-neutral-500 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:border-white"
                >
                  {look.secondaryCta.label}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Caption */}
        <p className="relative z-10 text-[11px] uppercase tracking-[0.18em] text-neutral-400">
          Runway Era &mdash; Editorial Campaign Archive
        </p>
      </div>

      {/* Right Layered Photography Stage with Subtle Parallax */}
      <div className="relative min-h-[380px] sm:min-h-[480px] lg:min-h-[580px] overflow-hidden bg-neutral-900">
        <motion.div
          style={prefersReducedMotion ? undefined : { y: imageY }}
          className="absolute -inset-y-8 inset-x-0"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={look.mainImage}
              src={look.mainImage}
              alt={look.mainAlt}
              loading="lazy"
              initial={{ opacity: 0.25, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </motion.div>

        {/* Floating Editorial Inset Frame */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: insetY }}
          className="hidden sm:flex flex-col absolute bottom-7 left-7 w-40 rounded-[2px] border border-white/30 bg-background p-1.5 shadow-editorial-modal"
        >
          <div className="aspect-[3/4] w-full overflow-hidden bg-surface-muted">
            <AnimatePresence mode="wait">
              <motion.img
                key={look.insetImage}
                src={look.insetImage}
                alt={look.insetAlt}
                loading="lazy"
                initial={{ opacity: 0.3 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.3 }}
                transition={{ duration: 0.3 }}
                className="h-full w-full object-cover object-top"
              />
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between px-1.5 pt-2 pb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-foreground">
            <span>{look.insetLabel}</span>
            <span className="font-display text-accent">{look.index}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default EditorialCampaign;
