import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Plus, Search, Trash2, X } from "lucide-react";
import { backendUrl, currency } from "../App";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ui/ConfirmModal";
import Pagination from "../components/ui/Pagination";
import StatusBadge from "../components/ui/StatusBadge";

const FALLBACK_IMG =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="100" viewBox="0 0 80 100"%3E%3Crect width="80" height="100" fill="%23f4f4f1"/%3E%3Ctext x="40" y="50" font-family="sans-serif" font-size="10" fill="%23787872" text-anchor="middle" dy=".3em"%3ENo img%3C/text%3E%3C/svg%3E';

const ProductRow = memo(function ProductRow({ item, onDelete, isDeleting }) {
  return (
    <div className="grid grid-cols-[56px_1fr_auto] items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface md:grid-cols-[64px_1.8fr_1fr_1fr_0.9fr_64px] md:px-5">
      <div className="aspect-[3/4] w-14 overflow-hidden rounded-[2px] border border-border bg-surface-muted md:w-12">
        <img
          src={item.image?.[0] || FALLBACK_IMG}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
          className="h-full w-full object-cover object-top"
        />
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 md:hidden">
          <span className="text-xs text-foreground-subtle">{item.category}</span>
          <span className="text-xs font-semibold text-foreground">
            {currency}
            {Number(item.price || 0).toFixed(2)}
          </span>
          {item.bestseller && <StatusBadge label="Bestseller" />}
        </div>
        {item.bestseller && (
          <div className="mt-1 hidden md:block">
            <StatusBadge label="Bestseller" />
          </div>
        )}
      </div>

      <div className="hidden md:block">
        <span className="inline-flex rounded-[2px] border border-border bg-surface-muted px-2 py-0.5 text-[11px] uppercase tracking-[0.06em] text-foreground-muted">
          {item.category}
        </span>
      </div>

      <div className="hidden md:block text-sm text-foreground-muted">
        {item.subCategory}
      </div>

      <div className="hidden md:block text-sm font-semibold text-foreground">
        {currency}
        {Number(item.price || 0).toFixed(2)}
      </div>

      <div className="flex justify-end md:justify-center">
        <button
          type="button"
          onClick={() => onDelete(item)}
          disabled={isDeleting}
          aria-label={`Delete ${item.name}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-transparent text-foreground-muted transition-colors hover:border-danger/30 hover:bg-red-50 hover:text-danger disabled:opacity-40 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
});

function ListProduct() {
  const { token } = useOutletContext();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [itemToDelete, setItemToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setCurrentPage(1);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${backendUrl}/products/list`);
      if (response.data.success) {
        setList(Array.isArray(response.data.data) ? [...response.data.data].reverse() : []);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filteredList = useMemo(() => {
    let result = list;

    if (debouncedQuery) {
      result = result.filter(
        (item) =>
          item.name?.toLowerCase().includes(debouncedQuery) ||
          item.category?.toLowerCase().includes(debouncedQuery) ||
          item.subCategory?.toLowerCase().includes(debouncedQuery)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter((item) => item.category === categoryFilter);
    }

    if (typeFilter !== "All") {
      result = result.filter((item) => item.subCategory === typeFilter);
    }

    if (sortBy === "price-asc") {
      return [...result].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...result].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "name") {
      return [...result].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    return result;
  }, [list, debouncedQuery, categoryFilter, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedList = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, safePage, pageSize]);

  const openDeleteModal = useCallback((item) => {
    setItemToDelete(item);
  }, []);

  const closeDeleteModal = useCallback(() => {
    if (!deletingId) setItemToDelete(null);
  }, [deletingId]);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const id = itemToDelete._id;
    setDeletingId(id);
    try {
      const response = await axios.post(
        `${backendUrl}/products/remove`,
        { id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        // Targeted local update avoids re-fetching entire catalog
        setList((prev) => prev.filter((item) => item._id !== id));
        setItemToDelete(null);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setCategoryFilter("All");
    setTypeFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedQuery) || categoryFilter !== "All" || typeFilter !== "All";

  return (
    <div className="space-y-6">
      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        message={`Are you sure you want to remove "${itemToDelete?.name || ""}"? This action cannot be undone.`}
        confirmLabel="Delete Product"
        isBusy={Boolean(deletingId)}
      />

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Inventory
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-bold text-foreground">
            Products
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            {list.length} {list.length === 1 ? "item" : "items"} in catalog
          </p>
        </div>

        <Link
          to="/add"
          className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-primary bg-primary px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-[2px] border border-border bg-background p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-subtle" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name or category..."
            aria-label="Search products"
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

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by category"
            className="rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground cursor-pointer focus-visible:border-border-strong focus-visible:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Women">Women</option>
            <option value="Men">Men</option>
            <option value="Kids">Kids</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by style type"
            className="rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground cursor-pointer focus-visible:border-border-strong focus-visible:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Topwear">Topwear</option>
            <option value="Bottomwear">Bottomwear</option>
            <option value="Winterwear">Winterwear</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-[2px] border border-border bg-background px-3 py-2 text-xs text-foreground cursor-pointer focus-visible:border-border-strong focus-visible:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] uppercase tracking-[0.1em] text-foreground-muted underline underline-offset-4 hover:text-foreground cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-[2px] border border-border bg-background">
        {loading ? (
          <Loader label="Loading products" />
        ) : filteredList.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-xl font-bold text-foreground">No products found</p>
            <p className="mt-1.5 text-sm text-foreground-muted">
              {hasActiveFilters
                ? "Try clearing your search or filters."
                : "Add your first product to populate the catalog."}
            </p>
            {hasActiveFilters && (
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
          <>
            <div className="hidden border-b border-border bg-surface-muted px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground-subtle md:grid md:grid-cols-[64px_1.8fr_1fr_1fr_0.9fr_64px] md:gap-4">
              <span>Image</span>
              <span>Name</span>
              <span>Category</span>
              <span>Type</span>
              <span>Price</span>
              <span className="text-center">Action</span>
            </div>

            <div className="divide-y divide-border">
              {paginatedList.map((item) => (
                <ProductRow
                  key={item._id}
                  item={item}
                  onDelete={openDeleteModal}
                  isDeleting={deletingId === item._id}
                />
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalItems={filteredList.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              pageSizeOptions={[10, 20, 50]}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default ListProduct;
