import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { CardHoverEffect } from "@/components/aceternity";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";

const CATEGORY_DEFS = [
  {
    index: "01",
    key: "Women",
    title: "Women",
    caption: "Refined essentials, denim edits, and elevated everyday silhouettes.",
    fallback: assets.pimg,
  },
  {
    index: "02",
    key: "Men",
    title: "Men",
    caption: "Clean everyday layers, structured staples, and modern proportions.",
    fallback: assets.pimg2,
  },
  {
    index: "03",
    key: "Kids",
    title: "Kids",
    caption: "Comfortable styles built for movement, durability, and ease.",
    fallback: assets.hero1,
  },
];

const QUICK_TYPE_LINKS = [
  {
    id: "type-topwear",
    title: "Topwear",
    description: "Tees, shirts, and structured everyday tops.",
    link: "/collection?type=Topwear",
  },
  {
    id: "type-bottomwear",
    title: "Bottomwear",
    description: "Denim, relaxed fits, and tailored trousers.",
    link: "/collection?type=Bottomwear",
  },
  {
    id: "type-winterwear",
    title: "Winterwear",
    description: "Outerwear and seasonal layers.",
    link: "/collection?type=Winterwear",
  },
];

function ShopByCategory() {
  const products = useSelector((state) => state.products?.products || []);
  const [activeIndex, setActiveIndex] = useState(0);

  const categories = useMemo(() => {
    return CATEGORY_DEFS.map((def) => {
      const items = products.filter((p) => p.category === def.key);
      return {
        ...def,
        count: items.length,
        image: items.find((p) => p.image?.[0])?.image[0] || def.fallback,
      };
    });
  }, [products]);

  const activeCategory = categories[activeIndex] || categories[0];

  return (
    <section className="border-t border-border bg-surface-muted py-20 sm:py-24">
      <Container>
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            as="h2"
            text1="Shop By"
            text2="Department"
            variant="serif"
            className="mb-0 text-3xl sm:text-5xl"
            subtitle="Hover or select a department to preview its look before stepping in."
          />
        </div>

        {/* Desktop Interactive Directory */}
        <div className="hidden lg:grid grid-cols-[1.2fr_0.8fr] items-center gap-12">
          <div className="divide-y divide-border-strong/20 border-y border-border-strong/20">
            {categories.map((cat, idx) => {
              const active = idx === activeIndex;
              return (
                <Link
                  key={cat.key}
                  to={`/collection?category=${encodeURIComponent(cat.key)}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  className="group flex items-center justify-between py-8 transition-colors focus-visible:outline-2 focus-visible:outline-foreground"
                >
                  <div className="flex items-baseline gap-6">
                    <span
                      className={`font-display text-sm font-bold tracking-[0.08em] transition-colors ${
                        active ? "text-accent" : "text-foreground-subtle"
                      }`}
                    >
                      {cat.index}
                    </span>
                    <div>
                      <h3
                        className={`font-display text-5xl xl:text-6xl font-bold tracking-tight transition-all duration-300 ${
                          active
                            ? "text-foreground translate-x-2"
                            : "text-foreground-muted/70 group-hover:text-foreground"
                        }`}
                      >
                        {cat.title}
                      </h3>
                      <p className="mt-2 max-w-md text-sm text-foreground-muted">
                        {cat.caption}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    {cat.count > 0 && (
                      <span className="text-[11px] uppercase tracking-[0.14em] text-foreground-subtle">
                        {cat.count} {cat.count === 1 ? "style" : "styles"}
                      </span>
                    )}
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-[2px] border transition-all duration-200 ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground"
                      }`}
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Right Live Preview Portrait */}
          <div className="relative mx-auto w-full max-w-sm">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2px] border border-border-strong/20 bg-accent-soft"
            />
            <Link
              to={`/collection?category=${encodeURIComponent(activeCategory.key)}`}
              className="relative block aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-border-strong bg-background"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeCategory.key}
                  src={activeCategory.image}
                  alt={`${activeCategory.title} department preview`}
                  initial={{ opacity: 0.2, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
                  className="h-full w-full object-cover object-top"
                />
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-border bg-background/95 px-4 py-3 text-xs uppercase tracking-[0.12em]">
                <span className="font-display font-bold text-foreground">
                  {activeCategory.index} &mdash; {activeCategory.title}
                </span>
                <span className="text-accent">Explore &rarr;</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Card Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:hidden">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              to={`/collection?category=${encodeURIComponent(cat.key)}`}
              className="group overflow-hidden rounded-[2px] border border-border bg-background"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-surface-muted">
                <img
                  src={cat.image}
                  alt={`${cat.title} department`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between border-t border-border px-4 py-3.5">
                <div>
                  <span className="font-display text-[11px] font-bold text-accent">
                    {cat.index}
                  </span>
                  <h3 className="font-display text-xl font-bold text-foreground">{cat.title}</h3>
                </div>
                <ArrowUpRight className="h-4 w-4 text-foreground" />
              </div>
            </Link>
          ))}
        </div>

        {/* Distinct Quick-Browse Aceternity CardHoverEffect Strip (Style Types) */}
        <div className="mt-14 border-t border-border pt-8">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-subtle">
            Or Jump Directly By Silhouette
          </p>
          <CardHoverEffect items={QUICK_TYPE_LINKS} className="-mx-2" />
        </div>
      </Container>
    </section>
  );
}

export default ShopByCategory;
