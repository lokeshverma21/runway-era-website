import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Badge from "@/components/ui/Badge";
import ProductCard from "@/components/products/ProductCard";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/animations";
import { formatMoney } from "@/utils/productUtils";

function BestSeller() {
  const { products, loading } = useSelector((state) => state.products || { products: [] });
  const currency = useSelector((state) => state.currency?.currency ?? "$");

  const bestSellers = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products.filter((item) => item.bestseller === true).slice(0, 5);
  }, [products]);

  // Only render when real bestseller items exist in the catalog
  if (!loading && bestSellers.length === 0) {
    return null;
  }

  const useSpotlightLayout = bestSellers.length >= 3;
  const [featured, ...rest] = bestSellers;

  return (
    <section className="py-20 sm:py-24 bg-background">
      <Container>
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            as="h2"
            text1="Selected"
            text2="Bestsellers"
            variant="serif"
            className="mb-0 text-3xl sm:text-5xl"
            subtitle="Standout pieces flagged as bestsellers in the Runway Era catalog."
          />
          <Link
            to="/collection"
            className="inline-flex w-fit items-center gap-1.5 border-b border-border-strong pb-1 text-xs font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Browse Full Catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {useSpotlightLayout ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1.35fr] lg:gap-8">
            {/* Lead Spotlight Card */}
            <FadeIn scroll y={18} className="flex flex-col">
              <Link
                to={`/product/${featured._id}`}
                className="group flex h-full flex-col overflow-hidden rounded-[2px] border border-border bg-surface transition-colors hover:border-border-strong"
              >
                <div className="relative flex-1 min-h-[360px] aspect-[4/5] w-full overflow-hidden bg-surface-muted">
                  {featured.image?.[0] && (
                    <img
                      src={featured.image[0]}
                      alt={featured.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <div className="absolute top-4 left-4">
                    <Badge variant="bestseller">Spotlight Bestseller</Badge>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4 border-t border-border bg-background p-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-accent">
                      {featured.category}
                      {featured.subCategory ? ` / ${featured.subCategory}` : ""}
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                      {featured.name}
                    </h3>
                    <p className="mt-2 text-lg font-semibold text-foreground">
                      {currency}
                      {formatMoney(featured.price)}
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-primary bg-primary text-primary-foreground transition-colors group-hover:bg-neutral-800">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            </FadeIn>

            {/* Companion Grid */}
            <StaggerGroup className="grid grid-cols-2 gap-4 lg:gap-5">
              {rest.slice(0, 4).map((item) => (
                <StaggerItem key={item._id}>
                  <ProductCard
                    id={item._id}
                    productImage={item.image?.[0]}
                    productName={item.name}
                    price={item.price}
                    category={item.category}
                    bestseller
                  />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        ) : (
          <StaggerGroup className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {bestSellers.map((item) => (
              <StaggerItem key={item._id}>
                <ProductCard
                  id={item._id}
                  productImage={item.image?.[0]}
                  productName={item.name}
                  price={item.price}
                  category={item.category}
                  bestseller
                />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </Container>
    </section>
  );
}

export default BestSeller;
