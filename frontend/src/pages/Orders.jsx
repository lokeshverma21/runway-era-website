import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { Package, RefreshCw } from "lucide-react";
import Container from "@/components/layout/Container";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { notify } from "@/components/ui/Toast";
import { formatMoney } from "@/utils/productUtils";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const STATUS_BADGE_MAP = {
  "Order Placed": "default",
  Shipped: "outline",
  Delivered: "bestseller",
  Cancelled: "sale",
};

function Orders() {
  useDocumentMeta({ title: "My Orders", noIndex: true });
  const currency = useSelector((state) => state.currency?.currency ?? "$");
  const token = useSelector((state) => state.auth.token);
  const { products, loading: productsLoading } = useSelector((state) => state.products || { products: [] });

  const [orderData, setOrderData] = useState([]);
  const [orderLoading, setOrderLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrderData = useCallback(async () => {
    if (!token) {
      setOrderLoading(false);
      return;
    }

    setOrderLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/orders/userorder`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrderData(response.data.data || []);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to fetch orders.";
      setError(message);
      notify.error(message);
    } finally {
      setOrderLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  if (!token) {
    return (
      <div className="border-t border-border bg-background">
        <Container className="py-24 text-center">
          <Package className="mx-auto mb-4 h-8 w-8 text-foreground-subtle" strokeWidth={1.4} />
          <h1 className="font-display text-3xl text-foreground">My Orders</h1>
          <p className="mt-3 text-sm text-foreground-muted">
            Sign in to view your order history.
          </p>
          <Link
            to="/login"
            className="mt-7 inline-flex rounded-[2px] bg-primary px-7 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800"
          >
            Sign In
          </Link>
        </Container>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-background">
      <div className="border-b border-border bg-surface py-10 sm:py-12">
        <Container className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
              Account
            </p>
            <h1 className="font-display mt-2 text-3xl sm:text-5xl text-foreground">
              My Orders
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={fetchOrderData} disabled={orderLoading}>
            <RefreshCw className={`h-3.5 w-3.5 ${orderLoading ? "animate-spin" : ""}`} />
            Refresh Orders
          </Button>
        </Container>
      </div>

      <Container className="py-10 sm:py-14">
        {orderLoading || (productsLoading && orderData.length === 0) ? (
          <div className="flex flex-col gap-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="rounded-[2px] border border-border p-6">
                <Skeleton className="h-5 w-48 mb-4" />
                <Skeleton className="h-20 w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[2px] border border-border bg-surface p-10 text-center">
            <p className="text-sm text-danger">{error}</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={fetchOrderData}>
              Try Again
            </Button>
          </div>
        ) : orderData.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[2px] border border-border bg-surface px-6 py-20 text-center">
            <Package className="mb-4 h-8 w-8 text-foreground-subtle" strokeWidth={1.3} />
            <h2 className="font-display text-2xl text-foreground">No orders yet</h2>
            <p className="mt-2 max-w-sm text-sm text-foreground-muted">
              Once you place an order, it will appear here with its details and status.
            </p>
            <Link
              to="/collection"
              className="mt-7 inline-flex rounded-[2px] bg-primary px-7 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orderData.map((order) => {
              const isPaid = order.payment === true || order.payment?.status === true;
              const shortId = `#${order._id?.toString().slice(-6).toUpperCase()}`;

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-[2px] border border-border bg-background"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                      <div>
                        <span className="uppercase tracking-[0.1em] text-foreground-subtle">Order </span>
                        <span className="font-semibold text-foreground">{shortId}</span>
                      </div>
                      <div>
                        <span className="uppercase tracking-[0.1em] text-foreground-subtle">Date </span>
                        <span className="font-medium text-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <div>
                        <span className="uppercase tracking-[0.1em] text-foreground-subtle">Method </span>
                        <span className="font-medium text-foreground">{order.paymentMethod}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge variant={isPaid ? "bestseller" : "default"}>
                        {isPaid ? "Paid" : "Payment Pending"}
                      </Badge>
                      <Badge variant={STATUS_BADGE_MAP[order.status] || "default"}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="divide-y divide-border px-5 sm:px-6">
                    {order.items.map((item, idx) => {
                      const populated =
                        typeof item.productId === "object" && item.productId !== null
                          ? item.productId
                          : null;
                      const lookupId = populated ? populated._id : item.productId;
                      const catalogMatch = products.find((p) => p._id === lookupId);

                      const itemName =
                        item.name || populated?.name || catalogMatch?.name || "Product unavailable";
                      const itemImage =
                        item.image || populated?.image?.[0] || catalogMatch?.image?.[0];
                      const unitPrice =
                        item.price ?? populated?.price ?? catalogMatch?.price;

                      return (
                        <div key={`${order._id}-${item._id || idx}`} className="flex items-center gap-4 py-4">
                          <div className="aspect-[3/4] w-14 sm:w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-muted">
                            {itemImage ? (
                              <img
                                src={itemImage}
                                alt={itemName}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[9px] uppercase text-foreground-subtle">
                                N/A
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">{itemName}</p>
                            <p className="mt-1 text-xs text-foreground-muted">
                              Size {item.size} &middot; Qty {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-medium text-foreground">
                            {unitPrice != null ? `${currency}${formatMoney(unitPrice)}` : "N/A"}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Order Footer */}
                  <div className="flex items-center justify-between border-t border-border bg-surface px-5 py-3.5 text-sm sm:px-6">
                    <span className="text-xs uppercase tracking-[0.1em] text-foreground-subtle">
                      Order Total
                    </span>
                    <span className="font-semibold text-foreground">
                      {currency}
                      {formatMoney(order.amount)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}

export default Orders;
