import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({ quantity, onChange, min = 1, max = 99 }) {
  return (
    <div className="inline-flex items-center rounded-full border border-neutral-300 dark:border-neutral-700">
      <button
        type="button"
        aria-label="Decrease quantity"
        className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
      >
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-medium">{quantity}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
