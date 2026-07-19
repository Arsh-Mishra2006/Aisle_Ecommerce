import { formatCurrency } from "../utils/format.js";

export default function PriceTag({ price, discountPrice, size = "md" }) {
  const textSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base";
  if (discountPrice != null) {
    const pct = Math.round((1 - discountPrice / price) * 100);
    return (
      <div className="flex items-baseline gap-2">
        <span className={`font-semibold ${textSize}`}>{formatCurrency(discountPrice)}</span>
        <span className="text-neutral-400 line-through text-sm">{formatCurrency(price)}</span>
        <span className="text-accent-600 dark:text-accent-400 text-xs font-semibold">-{pct}%</span>
      </div>
    );
  }
  return <span className={`font-semibold ${textSize}`}>{formatCurrency(price)}</span>;
}
