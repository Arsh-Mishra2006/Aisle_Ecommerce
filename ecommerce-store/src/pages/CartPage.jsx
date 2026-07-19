import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "../store/cartStore.js";
import { useAuthStore } from "../store/authStore.js";
import { calculateTotals } from "../utils/pricing.js";
import { formatCurrency } from "../utils/format.js";
import QuantitySelector from "../components/QuantitySelector.jsx";
import CouponInput from "../components/CouponInput.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Button from "../components/Button.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.coupon);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const navigate = useNavigate();

  const { lines, subtotal, shipping, discount, tax, grandTotal } = calculateTotals(items, coupon);

  function handleCheckout() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
      <Breadcrumbs trail={[{ label: "Cart" }]} />
      <h1 className="text-2xl font-bold">Your Cart</h1>

      {lines.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add something you love — it'll show up here."
          action={
            <Link to="/products">
              <Button className="mt-2">Start shopping</Button>
            </Link>
          }
        />
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="divide-y divide-neutral-200 lg:col-span-2 dark:divide-neutral-800">
            {lines.map((line) => (
              <div key={`${line.productId}-${line.color}-${line.size}`} className="flex gap-4 py-4">
                <Link to={`/products/${line.productId}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900">
                  <img src={line.product.images[0]} alt="" className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${line.productId}`} className="line-clamp-1 font-medium hover:text-brand-600 dark:hover:text-brand-400">
                    {line.product.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {[line.color, line.size].filter(Boolean).join(" · ") || line.product.brand}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{formatCurrency(line.unitPrice)}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <QuantitySelector
                      quantity={line.quantity}
                      onChange={(q) => updateQuantity(line.productId, line.color, line.size, q)}
                      max={line.product.stock || 99}
                    />
                    <button
                      onClick={() => removeItem(line.productId, line.color, line.size)}
                      aria-label="Remove item"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-900"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="shrink-0 self-start font-semibold">{formatCurrency(line.lineTotal)}</p>
              </div>
            ))}
          </div>

          <div className="h-fit space-y-4 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
            <h2 className="text-lg font-semibold">Order Summary</h2>
            <CouponInput />
            <div className="space-y-2 text-sm">
              <Row label="Subtotal" value={formatCurrency(subtotal)} />
              {discount > 0 && <Row label="Discount" value={`-${formatCurrency(discount)}`} highlight />}
              <Row label="Shipping" value={shipping === 0 ? "Free" : formatCurrency(shipping)} />
              <Row label="Tax" value={formatCurrency(tax)} />
              <div className="border-t border-neutral-200 pt-2 dark:border-neutral-800">
                <Row label="Total" value={formatCurrency(grandTotal)} bold />
              </div>
            </div>
            <Button className="w-full" onClick={handleCheckout}>
              Proceed to checkout
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, bold, highlight }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-semibold" : "text-neutral-600 dark:text-neutral-300"}`}>
      <span>{label}</span>
      <span className={highlight ? "text-emerald-600 dark:text-emerald-400" : ""}>{value}</span>
    </div>
  );
}
