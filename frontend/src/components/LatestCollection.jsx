import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import ProductCard from "@/components/products/ProductCard";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";
import { isProductNew } from "@/utils/productUtils";

const FILTER_TABS = ["All", "Women", "Men", "Kids"];

function LatestCollection() {
  const { products, loading, error } = useSelector((state) => state.products || { products: [] });
  const [activeTab, setActiveTab] = useState("All");

  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    const base = activeTab === "All"
      ? products
      : products.filter((item) => item.category === activeTab);
    return base.slice(0, 8);
  }, [products, activeTab]);

  return (
    <section className="border-t border-border bg-surface py-20 sm:py-24">
      <Container>
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            as="h2"
            text1="New"
            text2="Arrivals"
            variant="serif"
            className="mb-0 text-3xl sm:text-5xl"
            subtitle="Recently added pieces from the Runway Era catalog—switch departments below to preview."
          />

          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
            {/* Interactive Quick Filter Tabs */}
            <div
              className="flex items-center gap-5 border-b border-border"
              role="tablist"
              aria-label="Filter new arrivals by category"
            >
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab)}
                    className={`relative pb-2.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      active
                        ? "font-semibold text-foreground"
                        : "text-foreground-subtle hover:text-foreground"
                    }`}
                  >
                    {tab}
                    {active && (
                      <motion.span
                        layoutId="new-arrivals-tab"
                        transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                        className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <Link
              to={
                activeTab === "All"
                  ? "/collection?sort=newest"
                  : `/collection?category=${encodeURIComponent(activeTab)}&sort=newest`
              }
              className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-border-strong bg-background px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[2px] border border-border bg-background px-6 py-10 text-center text-sm text-danger">
            {error}
          </div>
        ) : filteredProducts.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5"
            >
              {filteredProducts.map((item) => (
                <ProductCard
                  key={item._id}
                  id={item._id}
                  productImage={item.image?.[0]}
                  productName={item.name}
                  price={item.price}
                  category={item.category}
                  bestseller={Boolean(item.bestseller)}
                  isNew={isProductNew(item)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="rounded-[2px] border border-border bg-background px-6 py-12 text-center text-sm text-foreground-muted">
            No {activeTab === "All" ? "" : `${activeTab.toLowerCase()} `}pieces available right now.
          </div>
        )}
      </Container>
    </section>
  );
}

export default LatestCollection;
