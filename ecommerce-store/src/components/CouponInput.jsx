import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useCartStore, AVAILABLE_COUPONS } from "../store/cartStore.js";
import toast from "react-hot-toast";

export default function CouponInput() {
  const [code, setCode] = useState("");
  const coupon = useCartStore((s) => s.coupon);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  function handleSubmit(e) {
    e.preventDefault();
    if (!code.trim()) return;
    const result = applyCoupon(code);
    if (result.ok) {
      toast.success(`Coupon applied — ${Math.round(result.discount * 100)}% off`);
      setCode("");
    } else {
      toast.error(result.error);
    }
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
        <span className="flex items-center gap-1.5">
          <Tag size={14} /> {coupon.code} applied ({Math.round(coupon.discount * 100)}% off)
        </span>
        <button onClick={removeCoupon} aria-label="Remove coupon">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder={`Coupon code (try ${AVAILABLE_COUPONS[0]})`}
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
      />
      <button type="submit" className="shrink-0 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white dark:bg-white dark:text-neutral-900">
        Apply
      </button>
    </form>
  );
}
