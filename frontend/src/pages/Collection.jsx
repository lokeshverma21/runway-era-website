import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import Container from "@/components/layout/Container";
import ProductCard from "@/components/products/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import { setSearchQuery } from "@/features/collections/searchSlice";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";
import { getProductTime, isProductNew } from "@/utils/productUtils";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Women", "Men", "Kids"];
const SUB_CATEGORIES = ["Topwear", "Bottomwear", "Winterwear"];

function parseListParam(params, key) {
  const raw = params.get(key);
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function Collection() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, loading, error } = useSelector((state) => state.products || { products: [] });
  const currency = useSelector((state) => state.currency?.currency ?? "$");

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const selectedCategories = useMemo(() => parseListParam(searchParams, "category"), [searchParams]);
  const selectedTypes = useMemo(() => parseListParam(searchParams, "type"), [searchParams]);
  const selectedSizes = useMemo(() => parseListParam(searchParams, "size"), [searchParams]);
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sortType = searchParams.get("sort") || "newest";
  const urlQuery = searchParams.get("q") || "";

  // Keep Redux search input synced with URL ?q=
  useEffect(() => {
    dispatch(setSearchQuery(urlQuery));
  }, [urlQuery, dispatch]);

  // Lock scroll and support Escape on mobile filter drawer
  useEffect(() => {
    if (!mobileFilterOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileFilterOpen]);

  // Derive available sizes from real catalog data
  const availableSizes = useMemo(() => {
    const order = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
    const sizeSet = new Set();
    products.forEach((p) => {
      if (Array.isArray(p.sizes)) {
        p.sizes.forEach((s) => sizeSet.add(s));
      }
    });
    return [...sizeSet].sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [products]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || (Array.isArray(value) && value.length === 0)) {
      next.delete(key);
    } else if (Array.isArray(value)) {
      next.set(key, value.join(","));
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next, { replace: true });
  };

  const toggleListValue = (key, currentList, value) => {
    const nextList = currentList.includes(value)
      ? currentList.filter((item) => item !== value)
      : [...currentList, value];
    updateParam(key, nextList);
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
    dispatch(setSearchQuery(""));
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (urlQuery.trim()) {
      const q = urlQuery.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.name?.toLowerCase().includes(q) ||
          item.category?.toLowerCase().includes(q) ||
          item.subCategory?.toLowerCase().includes(q)
      );
    }

    if (selectedCategories.length > 0) {
      list = list.filter((item) => selectedCategories.includes(item.category));
    }

    if (selectedTypes.length > 0) {
      list = list.filter((item) => selectedTypes.includes(item.subCategory));
    }

    if (selectedSizes.length > 0) {
      list = list.filter(
        (item) =>
          Array.isArray(item.sizes) &&
          item.sizes.some((s) => selectedSizes.includes(s))
      );
    }

    const minVal = minPrice !== "" ? Number(minPrice) : null;
    const maxVal = maxPrice !== "" ? Number(maxPrice) : null;
    if (minVal !== null && Number.isFinite(minVal)) {
      list = list.filter((item) => item.price >= minVal);
    }
    if (maxVal !== null && Number.isFinite(maxVal)) {
      list = list.filter((item) => item.price <= maxVal);
    }

    if (sortType === "low-high") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortType === "high-low") {
      list.sort((a, b) => b.price - a.price);
    } else {
      // Newest: prefer createdAt desc when available, otherwise preserve reversed catalog order
      const hasTimestamps = list.some((item) => item.createdAt);
      if (hasTimestamps) {
        list.sort((a, b) => getProductTime(b) - getProductTime(a));
      }
    }

    return list;
  }, [
    products,
    urlQuery,
    selectedCategories,
    selectedTypes,
    selectedSizes,
    minPrice,
    maxPrice,
    sortType,
  ]);

  const activeFilterChips = [
    ...selectedCategories.map((c) => ({
      key: `cat-${c}`,
      label: c,
      onRemove: () => toggleListValue("category", selectedCategories, c),
    })),
    ...selectedTypes.map((t) => ({
      key: `type-${t}`,
      label: t,
      onRemove: () => toggleListValue("type", selectedTypes, t),
    })),
    ...selectedSizes.map((s) => ({
      key: `size-${s}`,
      label: `Size ${s}`,
      onRemove: () => toggleListValue("size", selectedSizes, s),
    })),
    ...(minPrice !== ""
      ? [{ key: "minPrice", label: `Min ${currency}${minPrice}`, onRemove: () => updateParam("minPrice", "") }]
      : []),
    ...(maxPrice !== ""
      ? [{ key: "maxPrice", label: `Max ${currency}${maxPrice}`, onRemove: () => updateParam("maxPrice", "") }]
      : []),
    ...(urlQuery.trim()
      ? [{ key: "q", label: `“${urlQuery.trim()}”`, onRemove: () => updateParam("q", "") }]
      : []),
  ];

  const headingTitle =
    selectedCategories.length === 1 && selectedTypes.length === 0
      ? `${selectedCategories[0]} Collection`
      : selectedTypes.length === 1 && selectedCategories.length === 0
        ? selectedTypes[0]
        : "All Collections";

  useDocumentMeta({
    title: headingTitle,
    description: `Browse ${headingTitle.toLowerCase()} at Runway Era. Filter by category, style type, size, and price.`,
  });

  const filterPanelContent = (
    <div className="flex flex-col gap-7">
      {/* Category */}
      <div>
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
          Category
        </h3>
        <div className="flex flex-col gap-2.5">
          {CATEGORIES.map((cat) => {
            const id = `filter-cat-${cat}`;
            const checked = selectedCategories.includes(cat);
            return (
              <label key={cat} htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-muted hover:text-foreground">
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleListValue("category", selectedCategories, cat)}
                  className="h-4 w-4 rounded-[2px] accent-[#141414] cursor-pointer"
                />
                <span className={checked ? "font-medium text-foreground" : ""}>{cat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Type / Subcategory */}
      <div className="border-t border-border pt-6">
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
          Style Type
        </h3>
        <div className="flex flex-col gap-2.5">
          {SUB_CATEGORIES.map((type) => {
            const id = `filter-type-${type}`;
            const checked = selectedTypes.includes(type);
            return (
              <label key={type} htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-muted hover:text-foreground">
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleListValue("type", selectedTypes, type)}
                  className="h-4 w-4 rounded-[2px] accent-[#141414] cursor-pointer"
                />
                <span className={checked ? "font-medium text-foreground" : ""}>{type}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Size (derived from real catalog) */}
      {availableSizes.length > 0 && (
        <div className="border-t border-border pt-6">
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
            Size
          </h3>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleListValue("size", selectedSizes, size)}
                  className={cn(
                    "min-w-[40px] rounded-[2px] border px-2.5 py-1.5 text-xs font-medium uppercase transition-colors cursor-pointer",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground-muted hover:border-border-strong hover:text-foreground"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="border-t border-border pt-6">
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
          Price Range ({currency})
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => updateParam("minPrice", e.target.value)}
              placeholder="Min"
              className="w-full rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => updateParam("maxPrice", e.target.value)}
              placeholder="Max"
              className="w-full rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:outline-none"
            />
          </div>
        </div>
      </div>

      {activeFilterChips.length > 0 && (
        <div className="border-t border-border pt-5">
          <Button variant="outline" size="sm" fullWidth onClick={clearAllFilters}>
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="border-t border-border bg-background">
      {/* Editorial Header */}
      <div className="border-b border-border bg-surface py-10 sm:py-14">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-foreground-subtle">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">Collections</span>
          </nav>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl sm:text-5xl text-foreground">
                {headingTitle}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm text-foreground-muted">
                Browse contemporary essentials and seasonal pieces across the Runway Era catalog.
              </p>
            </div>
            {!loading && (
              <p className="text-xs uppercase tracking-[0.12em] text-foreground-subtle shrink-0">
                {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
              </p>
            )}
          </div>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="py-8 sm:py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
          {/* Desktop Sidebar */}
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24 pr-4">{filterPanelContent}</div>
          </aside>

          {/* Products Area */}
          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-2 rounded-[2px] border border-border-strong px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-foreground hover:bg-surface-muted lg:hidden cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilterChips.length > 0 && (
                  <span className="rounded-[2px] bg-primary px-1.5 py-0.5 text-[10px] leading-none text-primary-foreground">
                    {activeFilterChips.length}
                  </span>
                )}
              </button>

              <p className="hidden text-xs uppercase tracking-[0.1em] text-foreground-subtle lg:block">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? "result" : "results"}
              </p>

              <div className="flex items-center gap-2 ml-auto">
                <label htmlFor="collection-sort" className="text-[11px] uppercase tracking-[0.1em] text-foreground-subtle hidden sm:inline">
                  Sort
                </label>
                <select
                  id="collection-sort"
                  value={sortType}
                  onChange={(e) => updateParam("sort", e.target.value)}
                  className="rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground focus-visible:border-border-strong focus-visible:outline-none cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterChips.length > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-border bg-surface-muted px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] text-foreground hover:border-border-strong cursor-pointer"
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    {chip.label}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-1 text-[11px] uppercase tracking-[0.1em] text-foreground-muted underline underline-offset-4 hover:text-foreground cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product Grid */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-[2px] border border-border bg-surface px-6 py-12 text-center text-sm text-danger">
                {error}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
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
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-[2px] border border-border bg-surface px-6 py-16 text-center">
                <p className="font-display text-2xl text-foreground">No matching pieces</p>
                <p className="mt-2 max-w-sm text-sm text-foreground-muted">
                  Try adjusting your filters or clearing your search query to browse the full catalog.
                </p>
                <Button variant="outline" size="sm" className="mt-6" onClick={clearAllFilters}>
                  Reset Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filter products">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-black/40"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
              className="fixed top-0 left-0 bottom-0 flex w-[min(86vw,320px)] flex-col border-r border-border bg-background shadow-editorial-modal"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  Filters
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-foreground hover:bg-surface-muted cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">{filterPanelContent}</div>
              <div className="border-t border-border p-4">
                <Button fullWidth onClick={() => setMobileFilterOpen(false)}>
                  View {filteredProducts.length} {filteredProducts.length === 1 ? "Piece" : "Pieces"}
                </Button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Collection;
