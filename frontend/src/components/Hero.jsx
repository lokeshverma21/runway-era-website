import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";

/**
 * Curated story chapters using verified Runway Era assets and the repository's
 * original Unsplash fashion photography IDs (HTTP 200 verified).
 * Designed around Pinterest-style layered mosaic composition, expressive
 * Bricolage Grotesque + Outfit typographic contrast, and subtle editorial linework.
 */
const STORY_CHAPTERS = [
  {
    id: "presence",
    number: "01",
    tabLabel: "Presence",
    kicker: "Chapter 01 — First Impression",
    headlineStart: "Dress Like",
    headlineHighlight: "Every Room",
    headlineEnd: "Belongs to You.",
    description:
      "Crisp silhouettes, understated confidence, and everyday garments composed to move effortlessly from morning coffee to late evenings.",
    ctaLabel: "Explore Collection",
    ctaTo: "/collection",
    secondaryLabel: "Shop Women",
    secondaryTo: "/collection?category=Women",
    noteTag: "Womenswear & Denim Edit",
    focal: {
      src: "https://images.unsplash.com/photo-1617922001439-4a2e6562f328?auto=format&fit=crop&q=85&w=1000",
      alt: "Woman in tailored neutral dress and wide-brim hat",
      caption: "Structured Neutral",
      to: "/collection?category=Women",
    },
    leftTop: {
      src: assets.hero2,
      alt: "Editorial denim look in warm ochre chair",
      to: "/collection?category=Women",
    },
    leftBottom: {
      src: "https://images.unsplash.com/photo-1618001789159-ffffe6f96ef2?auto=format&fit=crop&q=85&w=700",
      alt: "Men's crisp white shirt and black tailored trousers",
      to: "/collection?category=Men",
    },
    rightTop: {
      src: "https://images.unsplash.com/photo-1590400516695-36708d3f964a?auto=format&fit=crop&q=85&w=700",
      alt: "Editorial ivory look beside architectural gate",
      to: "/collection?category=Women",
    },
    rightBottom: {
      src: "https://images.unsplash.com/photo-1717724162644-75f624f413ca?auto=format&fit=crop&q=85&w=700",
      alt: "Contemporary menswear patterned shirt in neutral studio",
      to: "/collection?category=Men",
    },
  },
  {
    id: "tailoring",
    number: "02",
    tabLabel: "Tailoring",
    kicker: "Chapter 02 — Sharp Form",
    headlineStart: "Quiet Lines.",
    headlineHighlight: "Unmistakable",
    headlineEnd: "Structure.",
    description:
      "Outerwear, overshirts, and clean staples pared back to what matters—proportion, texture, and the ease of wearing something well cut.",
    ctaLabel: "Shop Outerwear",
    ctaTo: "/collection?type=Winterwear",
    secondaryLabel: "Shop Men",
    secondaryTo: "/collection?category=Men",
    noteTag: "Menswear & Structured Layers",
    focal: {
      src: "https://images.unsplash.com/photo-1670333638522-6703579e59db?auto=format&fit=crop&q=85&w=1000",
      alt: "Model in structured black leather jacket over ivory knit",
      caption: "City Utility Jacket",
      to: "/collection?category=Men",
    },
    leftTop: {
      src: "https://images.unsplash.com/photo-1626557981101-aae6f84aa6ff?auto=format&fit=crop&q=85&w=700",
      alt: "Monochrome white trousers and patterned shirt",
      to: "/collection?category=Men",
    },
    leftBottom: {
      src: assets.pimg,
      alt: "Light-wash denim jacket studio portrait",
      to: "/collection?category=Women",
    },
    rightTop: {
      src: "https://images.unsplash.com/photo-1717724162644-75f624f413ca?auto=format&fit=crop&q=85&w=700",
      alt: "Relaxed printed shirt in warm interior",
      to: "/collection?type=Topwear",
    },
    rightBottom: {
      src: "https://images.unsplash.com/photo-1618001789159-ffffe6f96ef2?auto=format&fit=crop&q=85&w=700",
      alt: "Sharp monochrome menswear styling",
      to: "/collection?category=Men",
    },
  },
  {
    id: "motion",
    number: "03",
    tabLabel: "Motion",
    kicker: "Chapter 03 — Everyday Energy",
    headlineStart: "Built for",
    headlineHighlight: "Real Days",
    headlineEnd: "& Bold Moods.",
    description:
      "When simplicity meets personality—relaxed streetwear, expressive graphics, and comfortable layers made for movement without compromise.",
    ctaLabel: "Shop Topwear",
    ctaTo: "/collection?type=Topwear",
    secondaryLabel: "Explore All",
    secondaryTo: "/collection",
    noteTag: "Streetwear & Everyday Sets",
    focal: {
      src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=85&w=1000",
      alt: "Bold ochre tracksuit editorial fashion portrait",
      caption: "Statement Fleece",
      to: "/collection?type=Winterwear",
    },
    leftTop: {
      src: assets.hero1,
      alt: "Editorial streetwear duo in patterned hoodies",
      to: "/collection?type=Topwear",
    },
    leftBottom: {
      src: "https://images.unsplash.com/photo-1590400516695-36708d3f964a?auto=format&fit=crop&q=85&w=700",
      alt: "Effortless daylight street styling",
      to: "/collection?category=Women",
    },
    rightTop: {
      src: assets.hero2,
      alt: "Relaxed denim look in warm armchair",
      to: "/collection?type=Bottomwear",
    },
    rightBottom: {
      src: assets.pimg2,
      alt: "Graphic navy cotton tee studio shot",
      to: "/collection?category=Men",
    },
  },
];

function RotatingStamp() {
  return (
    <Link
      to="/collection"
      aria-label="Browse all collections"
      className="group relative inline-flex h-24 w-24 items-center justify-center rounded-full border border-border bg-background/90 text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-foreground"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-20 w-20 animate-[spin_22s_linear_infinite] group-hover:[animation-play-state:paused]"
        aria-hidden="true"
      >
        <defs>
          <path
            id="hero-stamp-circle"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="9.2"
          fontWeight="500"
          letterSpacing="2.4"
          className="uppercase"
        >
          <textPath href="#hero-stamp-circle">
            EXPLORE • RUNWAY ERA •
          </textPath>
        </text>
      </svg>
      <span className="absolute flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-110">
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
      </span>
    </Link>
  );
}

function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const chapter = STORY_CHAPTERS[activeIndex];
  const total = STORY_CHAPTERS.length;

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, total]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const handleScrollDown = () => {
    const nextSection = document.getElementById("editorial-campaign") || document.querySelector("section + section");
    nextSection?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-border bg-surface pt-8 pb-8 sm:pt-12 sm:pb-12 lg:pt-14 lg:pb-14"
    >
      {/* Subtle architectural concentric arcs & flowing hairline motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[820px] w-[1440px] max-w-none opacity-65"
        viewBox="0 0 1440 820"
        fill="none"
      >
        <circle cx="720" cy="460" r="240" stroke="#e5e5df" strokeWidth="1" />
        <circle cx="720" cy="460" r="360" stroke="#e5e5df" strokeWidth="1" />
        <circle cx="720" cy="460" r="490" stroke="#ecebe6" strokeWidth="1" />
        <path
          d="M -40 530 C 220 430, 340 620, 560 510 C 780 400, 980 610, 1480 420"
          stroke="#d8cbbb"
          strokeWidth="1.25"
          strokeDasharray="6 6"
        />
      </svg>

      <Container className="relative z-10">
        {/* Top Story Header */}
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`kicker-${chapter.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-accent"
            >
              <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
              {chapter.kicker}
              <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
            </motion.p>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.h1
              key={`title-${chapter.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
              className="font-display mt-4 text-[34px] font-bold leading-[1.04] tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl lg:text-[66px]"
            >
              {chapter.headlineStart}{" "}
              <span className="inline-block rounded-[3px] border border-border-strong bg-accent-soft px-2.5 py-0.5 font-medium text-foreground align-baseline mx-0.5 -rotate-[1deg]">
                {chapter.headlineHighlight}
              </span>{" "}
              <span className="block sm:inline">{chapter.headlineEnd}</span>
            </motion.h1>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`desc-${chapter.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE_EDITORIAL }}
              className="mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-foreground-muted"
            >
              {chapter.description}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Pinterest-Inspired 5-Frame Story Mosaic */}
        <div className="relative mt-9 sm:mt-11 lg:mt-12 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_minmax(320px,390px)_1fr] lg:grid-cols-[1fr_minmax(350px,420px)_1fr] lg:gap-7">
          {/* Left Side Rail */}
          <div className="hidden md:flex flex-col justify-between gap-4 h-full py-2">
            {/* Rotating Editorial Stamp */}
            <div className="flex items-start justify-between pr-2">
              <RotatingStamp />
              <div className="hidden lg:flex flex-col items-end pt-2 text-right">
                <span className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
                  Lookbook
                </span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-foreground-subtle">
                  {chapter.number} / 0{total}
                </span>
              </div>
            </div>

            {/* Two staggered companion frames */}
            <div className="grid grid-cols-2 items-end gap-3 lg:gap-4">
              <Link
                to={chapter.leftTop.to}
                className="group overflow-hidden rounded-[2px] border border-border bg-surface-muted aspect-[3/4] mb-6 lg:mb-10 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`lt-${chapter.id}`}
                    src={chapter.leftTop.src}
                    alt={chapter.leftTop.alt}
                    initial={{ opacity: 0.25, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </AnimatePresence>
              </Link>

              <Link
                to={chapter.leftBottom.to}
                className="group overflow-hidden rounded-[2px] border border-border bg-surface-muted aspect-[3/4] focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`lb-${chapter.id}`}
                    src={chapter.leftBottom.src}
                    alt={chapter.leftBottom.alt}
                    initial={{ opacity: 0.25, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.45, delay: 0.06, ease: EASE_EDITORIAL }}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </AnimatePresence>
              </Link>
            </div>
          </div>

          {/* Centerpiece Focal Frame with Offset Architectural Backplate */}
          <div className="relative mx-auto w-full max-w-[420px]">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[2px] border border-border-strong/20 bg-accent-soft"
            />
            <Link
              to={chapter.focal.to}
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-border-strong bg-surface-muted focus-visible:outline-2 focus-visible:outline-foreground"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={`focal-${chapter.id}`}
                  src={chapter.focal.src}
                  alt={chapter.focal.alt}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  initial={{ opacity: 0.2, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </AnimatePresence>

              {/* Minimal Editorial Overlay Caption */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-4 sm:p-5 text-white">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-200">
                      Story {chapter.number} / 0{total}
                    </p>
                    <p className="font-display mt-0.5 text-lg sm:text-xl font-semibold tracking-tight text-white">
                      {chapter.focal.caption}
                    </p>
                  </div>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-white/50 bg-black/25 text-white transition-colors group-hover:bg-white group-hover:text-neutral-900">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Right Side Rail */}
          <div className="hidden md:flex flex-col justify-between gap-4 h-full py-2">
            {/* Editorial Annotation Callout */}
            <div className="flex flex-col items-end text-right pt-2 pl-2">
              <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-foreground underline decoration-accent underline-offset-4">
                {chapter.noteTag}
              </p>
              <Link
                to={chapter.secondaryTo}
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-foreground-muted transition-colors hover:text-foreground"
              >
                {chapter.secondaryLabel}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Two staggered companion frames */}
            <div className="grid grid-cols-2 items-start gap-3 lg:gap-4">
              <Link
                to={chapter.rightTop.to}
                className="group overflow-hidden rounded-[2px] border border-border bg-surface-muted aspect-[3/4] focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`rt-${chapter.id}`}
                    src={chapter.rightTop.src}
                    alt={chapter.rightTop.alt}
                    initial={{ opacity: 0.25, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.45, delay: 0.04, ease: EASE_EDITORIAL }}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </AnimatePresence>
              </Link>

              <Link
                to={chapter.rightBottom.to}
                className="group overflow-hidden rounded-[2px] border border-border bg-surface-muted aspect-[3/4] mt-6 lg:mt-10 focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`rb-${chapter.id}`}
                    src={chapter.rightBottom.src}
                    alt={chapter.rightBottom.alt}
                    initial={{ opacity: 0.25, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.45, delay: 0.08, ease: EASE_EDITORIAL }}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </AnimatePresence>
              </Link>
            </div>
          </div>

          {/* Mobile Companion Strip (shown below focal portrait on <md) */}
          <div className="grid grid-cols-2 gap-3 pt-2 md:hidden">
            <Link
              to={chapter.leftTop.to}
              className="aspect-[3/4] overflow-hidden rounded-[2px] border border-border bg-surface-muted"
            >
              <img
                src={chapter.leftTop.src}
                alt={chapter.leftTop.alt}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </Link>
            <Link
              to={chapter.rightTop.to}
              className="aspect-[3/4] overflow-hidden rounded-[2px] border border-border bg-surface-muted"
            >
              <img
                src={chapter.rightTop.src}
                alt={chapter.rightTop.alt}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </Link>
          </div>
        </div>

        {/* Bottom Interactive Story Bar */}
        <div className="mt-9 sm:mt-11 flex flex-col gap-5 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          {/* Chapter Stepper */}
          <div className="flex items-center justify-center gap-5 sm:justify-start" role="tablist" aria-label="Story chapters">
            {STORY_CHAPTERS.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className="relative pb-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-foreground"
                >
                  <span
                    className={`font-display text-xs font-semibold tracking-[0.06em] transition-colors ${
                      active ? "text-foreground" : "text-foreground-subtle hover:text-foreground-muted"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`ml-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      active ? "font-medium text-foreground" : "text-foreground-subtle hover:text-foreground-muted"
                    }`}
                  >
                    {item.tabLabel}
                  </span>
                  <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-border" />
                  {active && (
                    <motion.span
                      layoutId="hero-story-progress"
                      transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Primary CTA */}
          <div className="flex items-center justify-center gap-3">
            <Link
              to={chapter.ctaTo}
              className="inline-flex items-center gap-2 rounded-[2px] border border-primary bg-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-neutral-800"
            >
              {chapter.ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={handleScrollDown}
              aria-label="Scroll to collections"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-[2px] border border-border bg-background px-4 py-3 text-[11px] uppercase tracking-[0.1em] text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              Scroll
            </button>
          </div>

          {/* Story Arrows */}
          <div className="hidden sm:flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous story chapter"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border bg-background text-foreground transition-colors hover:border-border-strong hover:bg-surface-muted cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next story chapter"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border-strong bg-primary text-primary-foreground transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
