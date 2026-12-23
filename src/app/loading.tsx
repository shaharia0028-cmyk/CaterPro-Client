export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-parchment border-t-pomegranate" />
      <p className="text-sm text-ink/60">Loading…</p>
    </div>
  );
}
