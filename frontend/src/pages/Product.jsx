import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ZoomIn,
} from "lucide-react";
import Container from "@/components/layout/Container";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import { notify } from "@/components/ui/Toast";
import RelatedProduct from "@/components/RelatedProduct";
import ProductCard from "@/components/products/ProductCard";
import { addToCartAsync, updateCartAsync } from "@/features/cart/cartSlice";
import { fetchProductById } from "@/features/collections/collectionSlice";
import { addRecentlyViewedId, getRecentlyViewedIds } from "@/lib/recentlyViewed";
import { formatMoney, isProductNew } from "@/utils/productUtils";
import { optimizeCloudinaryUrl } from "@/utils/imageUtils";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import JsonLd from "@/components/common/JsonLd";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";
import { cn } from "@/lib/utils";

function AccordionItem({ title, isOpen, onToggle, children }) {
  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:text-accent cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-foreground-muted transition-transform duration-200",
            isOpen && "rotate-180"
          )}
          strokeWidth={1.6}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-sm leading-relaxed text-foreground-muted">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Product() {
  const dispatch = useDispatch();
  const { productId } = useParams();

  const { products, loading, error } = useSelector((state) => state.products || { products: [] });
  const cartItems = useSelector((state) => state.cart.cartItems || []);
  const token = useSelector((state) => state.auth.token);
  const currency = useSelector((state) => state.currency?.currency ?? "$");

  const product = products.find((item) => item._id === productId);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [productSize, setProductSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState("details");
  const [recentIds, setRecentIds] = useState([]);

  useEffect(() => {
    setProductSize("");
    setQuantity(1);
    setActiveImageIndex(0);
    setLightboxOpen(false);
  }, [productId]);

  useEffect(() => {
    if (!product && productId) {
      dispatch(fetchProductById(productId));
    }
  }, [dispatch, productId, product]);

  useEffect(() => {
    if (product?._id) {
      const updated = addRecentlyViewedId(product._id);
      setRecentIds(updated.filter((id) => id !== product._id));
    } else {
      setRecentIds(getRecentlyViewedIds().filter((id) => id !== productId));
    }
  }, [product?._id, productId]);

  const images = Array.isArray(product?.image) ? product.image.filter(Boolean) : [];
  const currentImage = images[activeImageIndex] || images[0] || "";

  useDocumentMeta({
    title: product?.name || "Product",
    description:
      product?.description ||
      "View sizing, photography, and details for this Runway Era piece.",
    image: currentImage ? optimizeCloudinaryUrl(currentImage, { width: 1200 }) : undefined,
    type: "product",
  });

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: images.map((url) => optimizeCloudinaryUrl(url, { width: 1200 })),
      sku: product._id,
      category: product.category,
      brand: {
        "@type": "Brand",
        name: "Runway Era",
      },
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: Number(product.price),
        availability: "https://schema.org/InStock",
        url: typeof window !== "undefined" ? window.location.href : "",
      },
    };
  }, [product, images]);

  useEffect(() => {
    if (!lightboxOpen || images.length <= 1) return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") {
        setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  const recentlyViewedProducts = useMemo(() => {
    return recentIds
      .map((id) => products.find((p) => p._id === id))
      .filter(Boolean)
      .slice(0, 4);
  }, [recentIds, products]);

  const stepLightbox = (delta) => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev + delta + images.length) % images.length);
  };

  const handleAddToCart = async () => {
    if (!productSize) {
      notify.error("Please select a size before adding to your bag.");
      return;
    }

    if (!token) {
      notify.error("Please sign in to add items to your bag.");
      return;
    }

    const existingItem = cartItems.find((item) => {
      const id = typeof item.productId === "object" ? item.productId?._id : item.productId;
      return id === product._id && item.size === productSize;
    });
    const prevQty = existingItem?.quantity || 0;

    setAdding(true);
    try {
      const addRes = await dispatch(
        addToCartAsync({ itemId: product._id, size: productSize })
      );

      if (addRes.meta.requestStatus !== "fulfilled") {
        notify.error(addRes.payload || "Could not add item to bag.");
        return;
      }

      if (quantity > 1) {
        const updRes = await dispatch(
          updateCartAsync({
            itemId: product._id,
            size: productSize,
            quantity: prevQty + quantity,
          })
        );
        if (updRes.meta.requestStatus !== "fulfilled") {
          notify.warning("Item added, but quantity could not be updated.");
          return;
        }
      }

      notify.success(`Added ${quantity} × ${product.name} (${productSize}) to your bag.`);
    } finally {
      setAdding(false);
    }
  };

  if (loading && !product) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center border-t border-border">
        <Spinner size="lg" label="Loading product" />
      </div>
    );
  }

  if (error && !product) {
    return (
      <Container className="py-20 text-center">
        <p className="text-sm text-danger">{error}</p>
        <Link to="/collection" className="mt-4 inline-block text-xs uppercase tracking-[0.12em] underline underline-offset-4">
          Back to Collections
        </Link>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-24 text-center">
        <h1 className="font-display text-3xl text-foreground">Product not found</h1>
        <p className="mt-3 text-sm text-foreground-muted">
          This piece may have been removed from the catalog.
        </p>
        <Link
          to="/collection"
          className="mt-6 inline-flex rounded-[2px] border border-border-strong px-6 py-3 text-xs uppercase tracking-[0.12em] text-foreground hover:bg-primary hover:text-primary-foreground"
        >
          Browse Collections
        </Link>
      </Container>
    );
  }

  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const isNew = isProductNew(product);

  return (
    <div className="border-t border-border bg-background">
      {productJsonLd && <JsonLd data={productJsonLd} id="product-jsonld" />}
      <Container className="py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-foreground-subtle">
          <Link to="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/collection" className="hover:text-foreground transition-colors">
            Collections
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link
                to={`/collection?category=${encodeURIComponent(product.category)}`}
                className="hover:text-foreground transition-colors"
              >
                {product.category}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3" />
          <span className="truncate max-w-[200px] text-foreground">{product.name}</span>
        </nav>

        {/* Product Layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar sm:w-20 sm:flex-col sm:overflow-visible shrink-0">
                {images.map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    className={cn(
                      "aspect-[3/4] w-16 sm:w-full shrink-0 overflow-hidden rounded-[2px] border bg-surface-muted transition-colors cursor-pointer",
                      activeImageIndex === index
                        ? "border-border-strong"
                        : "border-border hover:border-neutral-400"
                    )}
                  >
                    <img
                      src={optimizeCloudinaryUrl(img, { width: 200 })}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 overflow-hidden rounded-[2px] border border-border bg-surface-muted aspect-[3/4]">
              {currentImage ? (
                <>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentImage}
                      src={optimizeCloudinaryUrl(currentImage, { width: 1100 })}
                      alt={product.name}
                      decoding="async"
                      initial={{ opacity: 0.25 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.25 }}
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      onClick={() => setLightboxOpen(true)}
                      className="h-full w-full cursor-zoom-in object-cover object-top"
                    />
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Zoom product image"
                    className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-border bg-background/90 text-foreground transition-colors hover:border-border-strong cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.12em] text-foreground-subtle">
                  Image unavailable
                </div>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
                {product.category}
                {product.subCategory ? ` / ${product.subCategory}` : ""}
              </span>
              {isNew && <Badge variant="new">New</Badge>}
              {product.bestseller && <Badge variant="bestseller">Bestseller</Badge>}
            </div>

            <h1 className="font-display mt-3 text-3xl sm:text-4xl leading-tight text-foreground">
              {product.name}
            </h1>

            <p className="mt-4 text-2xl font-medium text-foreground">
              {currency}
              {formatMoney(product.price)}
            </p>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-foreground-muted">
              {product.description}
            </p>

            {/* Size Selection */}
            <div className="mt-8 border-t border-border pt-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                  Select Size
                </p>
                {productSize && (
                  <span className="text-xs text-foreground-muted">
                    Selected: <strong className="text-foreground">{productSize}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Available sizes">
                {sizes.map((size) => {
                  const selected = productSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setProductSize(size)}
                      aria-pressed={selected}
                      className={cn(
                        "min-w-[52px] rounded-[2px] border px-4 py-2.5 text-xs font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-foreground hover:border-border-strong"
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Bag */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <div className="inline-flex items-center justify-between rounded-[2px] border border-border bg-background sm:w-32">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  className="inline-flex h-12 w-10 items-center justify-center text-foreground transition-colors hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-sm font-medium text-foreground" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  disabled={quantity >= 10}
                  className="inline-flex h-12 w-10 items-center justify-center text-foreground transition-colors hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                loading={adding}
                size="lg"
                className="flex-1 h-12"
              >
                Add to Bag
              </Button>
            </div>

            <p className="mt-3 text-xs text-foreground-subtle">
              Cash on delivery available. Easy exchange &amp; return within 7 days.
            </p>

            {/* Factual Accordions */}
            <div className="mt-8 border-t border-border">
              <AccordionItem
                title="Product Description"
                isOpen={openAccordion === "details"}
                onToggle={() => setOpenAccordion(openAccordion === "details" ? "" : "details")}
              >
                <p>{product.description}</p>
              </AccordionItem>

              <AccordionItem
                title="Available Sizes"
                isOpen={openAccordion === "sizes"}
                onToggle={() => setOpenAccordion(openAccordion === "sizes" ? "" : "sizes")}
              >
                <p>
                  {sizes.length > 0
                    ? `Currently listed sizes for this item: ${sizes.join(", ")}.`
                    : "Size availability is not listed for this item."}
                </p>
              </AccordionItem>

              <AccordionItem
                title="Shipping & Return Policy"
                isOpen={openAccordion === "shipping"}
                onToggle={() => setOpenAccordion(openAccordion === "shipping" ? "" : "shipping")}
              >
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>Standard shipping fee of {currency}10.00 applies per order.</li>
                  <li>Cash on delivery is available.</li>
                  <li>Easy return and exchange policy within 7 days.</li>
                </ul>
              </AccordionItem>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <RelatedProduct
          category={product.category}
          subCategory={product.subCategory}
          currentProductId={product._id}
        />

        {/* Recently Viewed Products */}
        {recentlyViewedProducts.length > 0 && (
          <section className="mt-20 border-t border-border pt-16">
            <h2 className="font-display mb-8 text-2xl sm:text-3xl text-foreground">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {recentlyViewedProducts.map((item) => (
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
          </section>
        )}
      </Container>

      {/* Lightbox Modal */}
      <Modal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={product.name}
        size="xl"
      >
        <div className="relative flex items-center justify-center bg-surface-muted rounded-[2px] overflow-hidden">
          {currentImage && (
            <img
              src={optimizeCloudinaryUrl(currentImage, { width: 1400 })}
              alt={product.name}
              decoding="async"
              className="max-h-[75vh] w-auto object-contain"
            />
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Previous image"
                className="absolute left-3 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-background/90 text-foreground hover:border-border-strong cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Next image"
                className="absolute right-3 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-background/90 text-foreground hover:border-border-strong cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default Product;
