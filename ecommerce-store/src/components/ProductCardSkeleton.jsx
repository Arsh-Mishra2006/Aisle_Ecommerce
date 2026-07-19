export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="aspect-square bg-neutral-200 dark:bg-neutral-800" />
      <div className="space-y-2 p-3.5">
        <div className="h-2.5 w-1/3 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-3.5 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-3.5 w-2/3 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-4 w-1/2 rounded bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  );
}
