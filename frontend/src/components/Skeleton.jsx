import { cx } from "../lib/cx";

export default function Skeleton({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cx("skeleton skeleton-shimmer block", className)}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="surface-card p-5">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-4 h-5 w-3/4" />
      <Skeleton className="mt-2 h-3.5 w-1/2" />
      <div className="mt-6 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
      </div>
      <Skeleton className="mt-6 h-10 w-full" />
    </div>
  );
}
