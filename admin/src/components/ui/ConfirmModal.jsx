import { useEffect } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  message,
  confirmLabel = "Delete",
  isBusy = false,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !isBusy) onClose?.();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={() => !isBusy && onClose?.()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-[2px] border border-border bg-background p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          aria-label="Close modal"
          className="absolute top-4 right-4 rounded-[2px] p-1 text-foreground-muted hover:bg-surface-muted hover:text-foreground disabled:opacity-40 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-red-200 bg-red-50 text-danger">
          <AlertTriangle className="h-5 w-5" strokeWidth={1.6} />
        </div>

        <h3 id="confirm-modal-title" className="font-display text-xl font-bold text-foreground">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{message}</p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-[2px] border border-border bg-background px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-foreground hover:border-border-strong disabled:opacity-40 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-danger bg-danger px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-white hover:bg-red-800 disabled:opacity-60 cursor-pointer"
          >
            {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
