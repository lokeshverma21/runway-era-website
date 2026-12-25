function Loader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-label={label}>
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-border border-t-primary" />
      <span className="text-xs uppercase tracking-[0.12em] text-foreground-subtle">{label}</span>
    </div>
  );
}

export default Loader;
