import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import { setSearchQuery, toggleSearch } from "@/features/collections/searchSlice";
import Container from "@/components/layout/Container";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";
import { formatMoney } from "@/utils/productUtils";
import { optimizeCloudinaryUrl } from "@/utils/imageUtils";

function SearchBar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const { showSearch, searchQuery } = useSelector((state) => state.search);
  const { products, loading } = useSelector((state) => state.products || { products: [] });
  const currency = useSelector((state) => state.currency?.currency ?? "$");

  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!showSearch) return undefined;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 60);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        dispatch(toggleSearch());
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showSearch, dispatch]);

  const suggestions = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((item) => {
        const name = item.name?.toLowerCase() || "";
        const category = item.category?.toLowerCase() || "";
        const subCategory = item.subCategory?.toLowerCase() || "";
        return name.includes(q) || category.includes(q) || subCategory.includes(q);
      })
      .slice(0, 6);
  }, [debouncedQuery, products]);

  const closeSearch = () => {
    dispatch(toggleSearch());
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    dispatch(setSearchQuery(trimmed));
    navigate(trimmed ? `/collection?q=${encodeURIComponent(trimmed)}` : "/collection");
    dispatch(toggleSearch());
  };

  const handleClear = () => {
    dispatch(setSearchQuery(""));
    inputRef.current?.focus();
  };

  return (
    <AnimatePresence>
      {showSearch && (
        <div
          className="fixed inset-x-0 top-16 sm:top-[72px] bottom-0 z-30"
          role="dialog"
          aria-modal="false"
          aria-label="Search catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeSearch}
            className="fixed inset-x-0 top-16 sm:top-[72px] bottom-0 bg-black/30"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="relative z-10 border-b border-border bg-background shadow-editorial-hover"
          >
            <Container className="py-6 sm:py-8">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-border-strong pb-3"
              >
                <Search className="h-5 w-5 shrink-0 text-foreground-muted" strokeWidth={1.5} />
                <input
                  ref={inputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                  placeholder="Search by garment, category, or style..."
                  aria-label="Search products"
                  className="w-full bg-transparent text-base sm:text-lg text-foreground placeholder:text-foreground-subtle focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="rounded-[2px] px-2 py-1 text-[11px] uppercase tracking-[0.08em] text-foreground-muted hover:text-foreground cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-[2px] bg-primary px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-primary-foreground hover:bg-neutral-800 cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-foreground-muted hover:bg-surface-muted hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              {/* Suggestions Area */}
              <div className="mt-5">
                {!searchQuery.trim() ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="uppercase tracking-[0.1em] text-foreground-subtle mr-2">
                      Browse:
                    </span>
                    {[
                      { label: "Women", to: "/collection?category=Women" },
                      { label: "Men", to: "/collection?category=Men" },
                      { label: "Kids", to: "/collection?category=Kids" },
                      { label: "Topwear", to: "/collection?type=Topwear" },
                      { label: "Bottomwear", to: "/collection?type=Bottomwear" },
                      { label: "Winterwear", to: "/collection?type=Winterwear" },
                    ].map((link) => (
                      <Link
                        key={link.label}
                        to={link.to}
                        onClick={closeSearch}
                        className="rounded-[2px] border border-border px-3 py-1.5 uppercase tracking-[0.08em] text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ) : loading && products.length === 0 ? (
                  <p className="py-4 text-sm text-foreground-muted">Loading catalog...</p>
                ) : suggestions.length > 0 ? (
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-foreground-subtle">
                      <span>Matching pieces</span>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="inline-flex items-center gap-1 text-foreground hover:underline cursor-pointer"
                      >
                        View all in collection
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto">
                      {suggestions.map((product) => (
                        <Link
                          key={product._id}
                          to={`/product/${product._id}`}
                          onClick={closeSearch}
                          className="group flex items-center gap-3.5 rounded-[2px] border border-border p-2.5 transition-colors hover:border-border-strong hover:bg-surface"
                        >
                          <div className="h-16 w-12 shrink-0 overflow-hidden bg-surface-muted">
                            {product.image?.[0] ? (
                              <img
                                src={optimizeCloudinaryUrl(product.image[0], { width: 160 })}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[9px] text-foreground-subtle">
                                N/A
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                              {product.name}
                            </p>
                            <p className="text-[11px] uppercase tracking-[0.06em] text-foreground-subtle">
                              {product.category} / {product.subCategory}
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-foreground">
                              {currency}
                              {formatMoney(product.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-foreground-muted">
                      No products matched <span className="font-medium text-foreground">&ldquo;{debouncedQuery.trim()}&rdquo;</span>.
                    </p>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="text-xs uppercase tracking-[0.1em] text-foreground underline underline-offset-4 cursor-pointer"
                    >
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            </Container>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default SearchBar;
