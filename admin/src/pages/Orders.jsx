import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { PackageCheck, RefreshCw, Search, X } from "lucide-react";
import { backendUrl, currency } from "../App";
import Loader from "../components/Loader";
import Pagination from "../components/ui/Pagination";
import StatusBadge from "../components/ui/StatusBadge";

const STATUS_TABS = ["All", "Order Placed", "Shipped", "Delivered", "Cancelled"];

const OrderCard = memo(function OrderCard({ order, onStatusChange, updating }) {
  const isPaid = order.payment === true || order.payment?.status === true;
  const shortId = `#${order._id?.toString().slice(-6).toUpperCase()}`;
  const totalUnits = order.items.reduce((sum, i) => sum + (i.quantity || 0), 0);

  return (
    <article className="overflow-hidden rounded-[2px] border border-border bg-background transition-colors hover:border-border-strong/50">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
          <span className="font-display font-bold tracking-wide text-foreground">{shortId}</span>
          <span className="text-foreground-subtle">
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
          <span className="text-foreground-muted">
            {totalUnits} {totalUnits === 1 ? "unit" : "units"}
          </span>
          <span className="text-foreground-muted">{order.paymentMethod}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={isPaid ? "Paid" : "Pending"} />
          <StatusBadge label={order.status} />
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-[1.6fr_1fr_auto] lg:items-start">
        {/* Items */}
        <div className="flex gap-3.5">
          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-border bg-surface text-foreground sm:flex">
            <PackageCheck className="h-4 w-4" strokeWidth={1.6} />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            {order.items.map((item, idx) => {
              const populated =
                typeof item.productId === "object" && item.productId !== null
                  ? item.productId
                  : null;
              const name = item.name || populated?.name || "Unknown Product";
              const price = item.price ?? populated?.price;
              return (
                <p key={item._id || idx} className="text-sm text-foreground">
                  <span className="font-medium">{name}</span>{" "}
                  <span className="text-foreground-muted">
                    &times; {item.quantity}
                    {item.size ? ` (${item.size})` : ""}
                  </span>
                  {price != null && (
                    <span className="ml-2 text-xs text-foreground-subtle">
                      {currency}
                      {Number(price).toFixed(2)}
                    </span>
                  )}
                </p>
              );
            })}
          </div>
        </div>

        {/* Customer Address */}
        <div className="text-xs leading-relaxed text-foreground-muted">
          <p className="font-semibold text-foreground">
            {order.address?.firstName} {order.address?.lastName}
          </p>
          <p>{order.address?.street}</p>
          <p>
            {order.address?.city}, {order.address?.state} {order.address?.zipcode},{" "}
            {order.address?.country}
          </p>
          <p className="mt-1 text-foreground-subtle">
            {order.address?.phone}
            {order.address?.email ? ` · ${order.address.email}` : ""}
          </p>
        </div>

        {/* Total & Status Selector */}
        <div className="flex flex-row items-center justify-between gap-4 border-t border-border pt-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <p className="font-display text-xl font-bold text-foreground">
            {currency}
            {Number(order.amount || 0).toFixed(2)}
          </p>
          <select
            value={order.status}
            disabled={updating}
            aria-label={`Update status for order ${shortId}`}
            onChange={(e) => onStatusChange(order._id, e.target.value)}
            className="rounded-[2px] border border-border-strong bg-background px-3 py-2 text-xs font-medium text-foreground cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
          >
            <option value="Order Placed">Order Placed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>
    </article>
  );
});

function Orders() {
  const { token } = useOutletContext();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setCurrentPage(1);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchOrders = useCallback(async () => {
    if (!token) {
      toast.error("Authentication token missing");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${backendUrl}/orders/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setOrders(Array.isArray(response.data.data) ? response.data.data : []);
      } else {
        toast.error(response.data.message || "Failed to fetch orders");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = useCallback(
    async (orderId, newStatus) => {
      setUpdatingId(orderId);
      try {
        const response = await axios.post(
          `${backendUrl}/orders/status`,
          { orderId, status: newStatus },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.data.success) {
          toast.success(response.data.message);
          // Targeted local update avoids re-fetching all orders on every change
          setOrders((prev) =>
            prev.map((order) =>
              order._id === orderId ? { ...order, status: newStatus } : order
            )
          );
        } else {
          toast.error(response.data.message || "Failed to update order status");
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to update order status");
      } finally {
        setUpdatingId(null);
      }
    },
    [token]
  );

  const filteredOrders = useMemo(() => {
    let result = orders;

    if (statusFilter !== "All") {
      result = result.filter((o) => o.status === statusFilter);
    }

    if (paymentFilter !== "All") {
      result = result.filter((o) => {
        const paid = o.payment === true || o.payment?.status === true;
        return paymentFilter === "Paid" ? paid : !paid;
      });
    }

    if (debouncedQuery) {
      result = result.filter((o) => {
        const id = o._id?.toLowerCase() || "";
        const customer = `${o.address?.firstName || ""} ${o.address?.lastName || ""}`.toLowerCase();
        const email = o.address?.email?.toLowerCase() || "";
        const phone = String(o.address?.phone || "").toLowerCase();
        const itemMatch = o.items.some((item) => {
          const populated = typeof item.productId === "object" ? item.productId : null;
          const name = (item.name || populated?.name || "").toLowerCase();
          return name.includes(debouncedQuery);
        });
        return (
          id.includes(debouncedQuery) ||
          customer.includes(debouncedQuery) ||
          email.includes(debouncedQuery) ||
          phone.includes(debouncedQuery) ||
          itemMatch
        );
      });
    }

    return result;
  }, [orders, statusFilter, paymentFilter, debouncedQuery]);

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length };
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, safePage, pageSize]);

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Fulfillment
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-bold text-foreground">
            Orders
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            {orders.length} total {orders.length === 1 ? "order" : "orders"}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-border-strong bg-background px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((status) => {
          const active = statusFilter === status;
          const count = statusCounts[status] || 0;
          return (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground-muted hover:border-border-strong hover:text-foreground"
              }`}
            >
              <span>{status}</span>
              <span className={`text-[10px] ${active ? "text-neutral-300" : "text-foreground-subtle"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Payment Filter */}
      <div className="flex flex-col gap-3 rounded-[2px] border border-border bg-background p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-subtle" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by order ID, customer, email, phone, or item..."
            aria-label="Search orders"
            className="w-full rounded-[2px] border border-border bg-surface py-2 pr-8 pl-9 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:bg-background focus-visible:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-foreground-subtle hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by payment status"
          className="rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground cursor-pointer focus-visible:border-border-strong focus-visible:outline-none"
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Orders List + Pagination */}
      {loading ? (
        <Loader label="Loading orders" />
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-[2px] border border-border bg-background px-6 py-16 text-center">
          <p className="font-display text-xl font-bold text-foreground">No orders found</p>
          <p className="mt-1.5 text-sm text-foreground-muted">
            Adjust your filters or search query to view matching orders.
          </p>
          {(statusFilter !== "All" || paymentFilter !== "All" || debouncedQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-[2px] border border-border-strong px-4 py-2 text-xs uppercase tracking-[0.1em] text-foreground hover:bg-primary hover:text-primary-foreground cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedOrders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onStatusChange={handleStatusChange}
              updating={updatingId === order._id}
            />
          ))}

          <div className="overflow-hidden rounded-[2px] border border-border">
            <Pagination
              currentPage={safePage}
              totalItems={filteredOrders.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              pageSizeOptions={[8, 16, 32]}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
