import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { assets } from "@/assets";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/animations";

const COLLECTION_DEFS = [
  {
    index: "01",
    key: "Topwear",
    title: "Topwear",
    tagline: "Everyday Foundation",
    description: "Tailored shirts, structured tees, and easy layers designed for effortless daily pairing.",
    fallback: assets.pimg2,
  },
  {
    index: "02",
    key: "Bottomwear",
    title: "Bottomwear",
    tagline: "Clean Proportions",
    description: "Relaxed silhouettes and sharp cuts built to anchor modern outfits.",
    fallback: assets.pimg,
  },
  {
    index: "03",
    key: "Winterwear",
    title: "Winterwear",
    tagline: "Layered Warmth",
    description: "Transitional outerwear and cold-weather pieces with understated presence.",
    fallback: assets.hero1,
  },
];

function FeaturedCollections() {
  const products = useSelector((state) => state.products?.products || []);

  const collections = useMemo(() => {
    return COLLECTION_DEFS.map((def) => {
      const matching = products.filter((p) => p.subCategory === def.key);
      const image = matching.find((p) => p.image?.[0])?.image[0] || def.fallback;
      return { ...def, count: matching.length, image };
    });
  }, [products]);

  const [primary, secondary, tertiary] = collections;

  return (
    <section id="featured-collections" className="py-20 sm:py-24 bg-background">
      <Container>
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            as="h2"
            text1="Curated"
            text2="Edits"
            variant="serif"
            className="mb-0 text-3xl sm:text-5xl"
            subtitle="Explore wardrobe foundations arranged as an editorial capsule."
          />
          <Link
            to="/collection"
            className="inline-flex w-fit items-center gap-1.5 border-b border-border-strong pb-1 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            All Collections
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Asymmetric Editorial Bento Spread */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:grid-rows-2 lg:gap-6">
          {/* Dominant Feature Card (Left, spans 7 cols x 2 rows) */}
          <FadeIn scroll y={18} className="lg:col-span-7 lg:row-span-2">
            <Link
              to={`/collection?type=${encodeURIComponent(primary.key)}`}
              className="group relative flex h-full min-h-[420px] sm:min-h-[520px] flex-col justify-end overflow-hidden rounded-[2px] border border-border bg-surface-muted focus-visible:outline-2 focus-visible:outline-foreground"
            >
              <img
                src={primary.image}
                alt={`${primary.title} collection`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              <span className="absolute top-5 left-5 rounded-[2px] border border-white/40 bg-black/25 px-3 py-1 font-display text-xs font-semibold tracking-[0.1em] text-white backdrop-blur-[2px]">
                {primary.index} / {primary.tagline}
              </span>

              <div className="relative z-10 flex flex-col gap-3 p-6 sm:p-8 text-white">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                      {primary.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-neutral-200 leading-relaxed">
                      {primary.description}
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-white/60 bg-white/10 text-white transition-all duration-200 group-hover:bg-white group-hover:text-neutral-900">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                {primary.count > 0 && (
                  <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-300">
                    {primary.count} {primary.count === 1 ? "piece available" : "pieces available"}
                  </p>
                )}
              </div>
            </Link>
          </FadeIn>

          {/* Right Top & Bottom Stacked Editorial Panels */}
          {[secondary, tertiary].map((item, idx) => (
            <FadeIn
              key={item.key}
              scroll
              y={18}
              delay={0.08 + idx * 0.08}
              className="lg:col-span-5"
            >
              <Link
                to={`/collection?type=${encodeURIComponent(item.key)}`}
                className="group grid h-full min-h-[250px] grid-cols-1 overflow-hidden rounded-[2px] border border-border bg-surface transition-colors hover:border-border-strong sm:grid-cols-[1.05fr_0.95fr] focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <div className="flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold tracking-[0.06em] text-accent">
                        {item.index}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-foreground-subtle">
                        {item.tagline}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-foreground-muted">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground">
                    <span>
                      {item.count > 0 ? `${item.count} ${item.count === 1 ? "piece" : "pieces"}` : "Explore"}
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>

                <div className="relative min-h-[200px] overflow-hidden bg-surface-muted sm:border-l border-t sm:border-t-0 border-border">
                  <img
                    src={item.image}
                    alt={`${item.title} collection`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default FeaturedCollections;
