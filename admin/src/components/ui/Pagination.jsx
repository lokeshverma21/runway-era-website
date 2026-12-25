import { memo, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function buildPageList(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis-left");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(totalItems, safePage * pageSize);

  const pageList = useMemo(
    () => buildPageList(safePage, totalPages),
    [safePage, totalPages]
  );

  if (totalItems === 0) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-background px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      {/* Range & Page Size */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-foreground-muted">
        <span>
          Showing <strong className="font-medium text-foreground">{startIndex}&ndash;{endIndex}</strong> of{" "}
          <strong className="font-medium text-foreground">{totalItems}</strong>
        </span>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-2">
            <span className="uppercase tracking-[0.08em] text-foreground-subtle">Rows</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-[2px] border border-border bg-background px-2 py-1 text-xs text-foreground cursor-pointer focus-visible:border-border-strong focus-visible:outline-none"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Page Buttons */}
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-background text-foreground transition-colors hover:border-border-strong disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pageList.map((entry) =>
          typeof entry === "string" ? (
            <span
              key={entry}
              className="inline-flex h-8 w-7 items-center justify-center text-xs text-foreground-subtle select-none"
            >
              &hellip;
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === safePage ? "page" : undefined}
              className={`inline-flex h-8 min-w-8 items-center justify-center rounded-[2px] border px-2 text-xs font-medium transition-colors cursor-pointer ${
                entry === safePage
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground-muted hover:border-border-strong hover:text-foreground"
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-background text-foreground transition-colors hover:border-border-strong disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}

export default memo(Pagination);
