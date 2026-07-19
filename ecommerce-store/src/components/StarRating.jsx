import { Star, StarHalf } from "lucide-react";

export default function StarRating({ rating = 0, size = 14, showValue = true, reviewCount }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center text-accent-500">
        {Array.from({ length: 5 }, (_, i) => {
          if (i < full) return <Star key={i} size={size} fill="currentColor" strokeWidth={0} />;
          if (i === full && half)
            return <StarHalf key={i} size={size} fill="currentColor" strokeWidth={0} />;
          return <Star key={i} size={size} className="text-neutral-300 dark:text-neutral-700" />;
        })}
      </div>
      {showValue && (
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {rating.toFixed(1)}
          {reviewCount != null ? ` (${reviewCount.toLocaleString()})` : ""}
        </span>
      )}
    </div>
  );
}
