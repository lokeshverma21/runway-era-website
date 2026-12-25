import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import {
  fetchCartAsync,
  removeFromCartAsync,
  updateCartAsync,
} from "@/features/cart/cartSlice.js";
import Container from "@/components/layout/Container";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import CartTotal from "@/components/CartTotal";
import { formatMoney } from "@/utils/productUtils";
import { optimizeCloudinaryUrl } from "@/utils/imageUtils";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";

function Cart() {
  useDocumentMeta({ title: "Shopping Bag", noIndex: true });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems, totalQuantity, loading } = useSelector((state) => state.cart);
  const token = useSelector((state) => state.auth.token);
  const currency = useSelector((state) => state.currency?.currency ?? "$");

  const [busyKey, setBusyKey] = useState(null);

  // Fetch cart once on mount / auth change (avoids unnecessary refetch loop on quantity updates)
  useEffect(() => {
    if (token) {
      dispatch(fetchCartAsync());
    }
  }, [dispatch, token]);

  const getProductInfo = (item) => {
    const product = typeof item.productId === "object" && item.productId !== null ? item.productId : null;
    const id = product ? product._id : item.productId;
    return {
      id,
      name: product?.name || "Product",
      price: Number(product?.price) || 0,
      image: product?.image?.[0] || "",
      category: product?.category || "",
    };
  };

  const handleQuantityChange = async (itemId, size, newQuantity) => {
    const qty = Number(newQuantity);
    if (!Number.isInteger(qty) || qty < 1) return;
    const key = `${itemId}-${size}`;
    setBusyKey(key);
    try {
      await dispatch(updateCartAsync({ itemId, size, quantity: qty }));
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemove = async (itemId, size) => {
    const key = `${itemId}-${size}`;
    setBusyKey(key);
    try {
      await dispatch(removeFromCartAsync({ itemId, size }));
    } finally {
      setBusyKey(null);
    }
  };

  if (!token) {
    return (
      <div className="border-t border-border bg-background">
        <Container className="py-24 text-center">
          <div className="mx-auto mb-5 inline-flex h-12 w-12 items-center justify-center rounded-[2px] border border-border bg-surface text-foreground-muted">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h1 className="font-display text-3xl text-foreground">Your shopping bag</h1>
          <p className="mt-3 text-sm text-foreground-muted">
            Sign in to view your saved bag and proceed to checkout.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button onClick={() => navigate("/login")}>Sign In</Button>
            <Link
              to="/collection"
              className="inline-flex rounded-[2px] border border-border-strong px-6 py-3 text-xs font-medium uppercase tracking-[0.1em] text-foreground hover:bg-surface-muted"
            >
              Continue Shopping
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-background">
      {/* Header */}
      <div className="border-b border-border bg-surface py-10 sm:py-12">
        <Container className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl text-foreground">Shopping Bag</h1>
            <p className="mt-2 text-xs uppercase tracking-[0.12em] text-foreground-subtle">
              {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
            </p>
          </div>
          <Link
            to="/collection"
            className="inline-flex w-fit items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-foreground-muted underline underline-offset-4 hover:text-foreground"
          >
            Continue Shopping
          </Link>
        </Container>
      </div>

      <Container className="py-10 sm:py-14">
        {loading && cartItems.length === 0 ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <Spinner size="lg" label="Loading shopping bag" />
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[2px] border border-border bg-surface px-6 py-20 text-center">
            <ShoppingBag className="mb-4 h-8 w-8 text-foreground-subtle" strokeWidth={1.3} />
            <h2 className="font-display text-2xl text-foreground">Your bag is empty</h2>
            <p className="mt-2 max-w-sm text-sm text-foreground-muted">
              Explore our collections to find pieces tailored for your wardrobe.
            </p>
            <Button className="mt-7" onClick={() => navigate("/collection")}>
              Explore Collection
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_0.9fr] lg:gap-14">
            {/* Cart Rows */}
            <div className="divide-y divide-border border-y border-border">
              <AnimatePresence initial={false}>
                {cartItems.map((item) => {
                  const info = getProductInfo(item);
                  const rowKey = `${info.id}-${item.size}`;
                  const isBusy = busyKey === rowKey;
                  const lineTotal = info.price * item.quantity;

                  return (
                    <motion.div
                      key={rowKey}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: isBusy ? 0.6 : 1 }}
                      exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                      className="flex gap-4 py-6 sm:gap-6"
                    >
                      <Link
                        to={info.id ? `/product/${info.id}` : "#"}
                        className="aspect-[3/4] w-20 sm:w-24 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-muted"
                      >
                        {info.image ? (
                          <img
                            src={optimizeCloudinaryUrl(info.image, { width: 220 })}
                            alt={info.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground-subtle">
                            No image
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col justify-between gap-3 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {info.category && (
                              <p className="text-[10px] uppercase tracking-[0.12em] text-foreground-subtle">
                                {info.category}
                              </p>
                            )}
                            <Link
                              to={info.id ? `/product/${info.id}` : "#"}
                              className="block truncate text-sm sm:text-base font-medium text-foreground hover:underline"
                            >
                              {info.name}
                            </Link>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-foreground-muted">
                              <span>
                                Unit: {currency}
                                {formatMoney(info.price)}
                              </span>
                              <span className="rounded-[2px] border border-border bg-surface-muted px-2 py-0.5 text-[11px] font-medium uppercase text-foreground">
                                Size {item.size}
                              </span>
                            </div>
                          </div>

                          <p className="shrink-0 text-sm sm:text-base font-semibold text-foreground">
                            {currency}
                            {formatMoney(lineTotal)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center rounded-[2px] border border-border bg-background">
                            <button
                              type="button"
                              disabled={isBusy || item.quantity <= 1}
                              onClick={() => handleQuantityChange(info.id, item.size, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${info.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-foreground hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium text-foreground">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuantityChange(info.id, item.size, item.quantity + 1)}
                              aria-label={`Increase quantity of ${info.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-foreground hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemove(info.id, item.size)}
                            aria-label={`Remove ${info.name} size ${item.size}`}
                            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-foreground-muted transition-colors hover:text-danger disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <aside className="lg:sticky lg:top-24 h-fit">
              <div className="rounded-[2px] border border-border bg-surface p-6 sm:p-7">
                <CartTotal />

                <Button
                  fullWidth
                  size="lg"
                  className="mt-6"
                  onClick={() => navigate("/place-order")}
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <Link
                  to="/collection"
                  className="mt-4 block text-center text-xs uppercase tracking-[0.1em] text-foreground-muted underline underline-offset-4 hover:text-foreground"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </div>
  );
}

export default Cart;
