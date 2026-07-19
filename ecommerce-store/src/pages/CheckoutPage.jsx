import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { CheckCircle2, Truck, Zap, CreditCard, Banknote } from "lucide-react";
import { addressSchema, paymentSchema } from "../utils/validation.js";
import { useCartStore } from "../store/cartStore.js";
import { useAuthStore } from "../store/authStore.js";
import { calculateTotals } from "../utils/pricing.js";
import { formatCurrency } from "../utils/format.js";
import { createOrder } from "../services/orderService.js";
import Stepper from "../components/Stepper.jsx";
import Button from "../components/Button.jsx";
import FormField, { inputClass } from "../components/FormField.jsx";

const STEPS = ["Address", "Shipping", "Payment", "Review"];
const EXPRESS_SHIPPING_COST = 16.99;

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState(null);
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [payment, setPayment] = useState(null);
  const [order, setOrder] = useState(null);
  const [placing, setPlacing] = useState(false);

  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.coupon);
  const clearCart = useCartStore((s) => s.clearCart);

  const totals = calculateTotals(items, coupon);
  const shippingCost = shippingMethod === "express" ? EXPRESS_SHIPPING_COST : totals.shipping;
  const grandTotal = totals.subtotal - totals.discount + totals.tax + shippingCost;

  if (!items.length && !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Add items to your cart before checking out.</p>
        <Link to="/products">
          <Button className="mt-4">Browse products</Button>
        </Link>
      </div>
    );
  }

  async function handlePlaceOrder() {
    setPlacing(true);
    try {
      const created = await createOrder({
        userId: user.id,
        items: totals.lines.map((l) => ({
          productId: l.productId,
          title: l.product.title,
          image: l.product.images[0],
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          color: l.color,
          size: l.size,
        })),
        address,
        shippingMethod,
        payment: { method: payment.method, last4: payment.cardNumber?.slice(-4) },
        totals: { ...totals, shipping: shippingCost, grandTotal },
        coupon,
      });
      setOrder(created);
      clearCart();
      toast.success("Order placed!");
    } catch {
      toast.error("Something went wrong placing your order.");
    } finally {
      setPlacing(false);
    }
  }

  if (order) {
    return <OrderSuccess order={order} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
      <Stepper steps={STEPS} currentStep={step} />

      {step === 1 && (
        <AddressStep
          initialValues={address}
          onNext={(values) => {
            setAddress(values);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <ShippingStep
          value={shippingMethod}
          onChange={setShippingMethod}
          standardCost={totals.shipping}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <PaymentStep
          initialValues={payment}
          onBack={() => setStep(2)}
          onNext={(values) => {
            setPayment(values);
            setStep(4);
          }}
        />
      )}

      {step === 4 && (
        <ReviewStep
          address={address}
          shippingMethod={shippingMethod}
          shippingCost={shippingCost}
          payment={payment}
          totals={totals}
          grandTotal={grandTotal}
          placing={placing}
          onBack={() => setStep(3)}
          onPlaceOrder={handlePlaceOrder}
        />
      )}
    </div>
  );
}

function AddressStep({ initialValues, onNext }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(addressSchema), defaultValues: initialValues || { country: "United States" } });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" error={errors.fullName?.message}>
          <input className={inputClass} {...register("fullName")} />
        </FormField>
        <FormField label="Phone" error={errors.phone?.message}>
          <input className={inputClass} {...register("phone")} />
        </FormField>
      </div>
      <FormField label="Address line 1" error={errors.line1?.message}>
        <input className={inputClass} {...register("line1")} />
      </FormField>
      <FormField label="Address line 2 (optional)">
        <input className={inputClass} {...register("line2")} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="City" error={errors.city?.message}>
          <input className={inputClass} {...register("city")} />
        </FormField>
        <FormField label="State" error={errors.state?.message}>
          <input className={inputClass} {...register("state")} />
        </FormField>
        <FormField label="ZIP code" error={errors.zip?.message}>
          <input className={inputClass} {...register("zip")} />
        </FormField>
      </div>
      <FormField label="Country" error={errors.country?.message}>
        <input className={inputClass} {...register("country")} />
      </FormField>
      <Button type="submit" className="w-full sm:w-auto">
        Continue to shipping
      </Button>
    </form>
  );
}

function ShippingStep({ value, onChange, standardCost, onBack, onNext }) {
  const options = [
    { id: "standard", icon: Truck, label: "Standard Shipping", desc: "3–5 business days", cost: standardCost },
    { id: "express", icon: Zap, label: "Express Shipping", desc: "1–2 business days", cost: EXPRESS_SHIPPING_COST },
  ];

  return (
    <div className="space-y-4">
      {options.map((opt) => (
        <label
          key={opt.id}
          className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
            value === opt.id ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30" : "border-neutral-200 dark:border-neutral-800"
          }`}
        >
          <span className="flex items-center gap-3">
            <input type="radio" checked={value === opt.id} onChange={() => onChange(opt.id)} className="h-4 w-4" />
            <opt.icon size={18} className="text-neutral-500" />
            <span>
              <span className="block text-sm font-medium">{opt.label}</span>
              <span className="block text-xs text-neutral-400">{opt.desc}</span>
            </span>
          </span>
          <span className="text-sm font-semibold">{opt.cost === 0 ? "Free" : formatCurrency(opt.cost)}</span>
        </label>
      ))}
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="button" onClick={onNext}>
          Continue to payment
        </Button>
      </div>
    </div>
  );
}

function PaymentStep({ initialValues, onBack, onNext }) {
  const [method, setMethod] = useState(initialValues?.method || "card");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(paymentSchema), defaultValues: initialValues || { method: "card" } });

  return (
    <form onSubmit={handleSubmit((values) => onNext({ ...values, method }))} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMethod("card")}
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            method === "card" ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30" : "border-neutral-200 dark:border-neutral-800"
          }`}
        >
          <CreditCard size={18} /> Card
        </button>
        <button
          type="button"
          onClick={() => setMethod("cod")}
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            method === "cod" ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30" : "border-neutral-200 dark:border-neutral-800"
          }`}
        >
          <Banknote size={18} /> Cash on Delivery
        </button>
      </div>

      {method === "card" && (
        <div className="space-y-4">
          <FormField label="Name on card" error={errors.cardName?.message}>
            <input className={inputClass} {...register("cardName")} />
          </FormField>
          <FormField label="Card number" error={errors.cardNumber?.message} hint="This is a demo — no real card is charged.">
            <input className={inputClass} placeholder="4242 4242 4242 4242" {...register("cardNumber")} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Expiry" error={errors.expiry?.message}>
              <input className={inputClass} placeholder="MM/YY" {...register("expiry")} />
            </FormField>
            <FormField label="CVC" error={errors.cvc?.message}>
              <input className={inputClass} placeholder="123" {...register("cvc")} />
            </FormField>
          </div>
        </div>
      )}

      {method === "cod" && (
        <p className="rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
          Pay with cash when your order arrives. No card details needed.
        </p>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="submit">Review order</Button>
      </div>
    </form>
  );
}

function ReviewStep({ address, shippingMethod, shippingCost, payment, totals, grandTotal, placing, onBack, onPlaceOrder }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
        <h3 className="mb-2 font-semibold">Shipping to</h3>
        <p className="text-neutral-600 dark:text-neutral-300">
          {address.fullName} · {address.phone}
          <br />
          {address.line1}
          {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.zip}
          <br />
          {address.country}
        </p>
        <p className="mt-2 text-neutral-500 dark:text-neutral-400">
          {shippingMethod === "express" ? "Express (1–2 business days)" : "Standard (3–5 business days)"}
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
        <h3 className="mb-2 font-semibold">Payment</h3>
        <p className="text-neutral-600 dark:text-neutral-300">
          {payment.method === "card" ? `Card ending in ${payment.cardNumber?.slice(-4)}` : "Cash on Delivery"}
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 p-4 text-sm dark:border-neutral-800">
        <h3 className="mb-2 font-semibold">Order items</h3>
        <div className="space-y-3">
          {totals.lines.map((line) => (
            <div key={`${line.productId}-${line.color}-${line.size}`} className="flex items-center gap-3">
              <img src={line.product.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="line-clamp-1">{line.product.title}</p>
                <p className="text-xs text-neutral-400">Qty {line.quantity}</p>
              </div>
              <p className="font-medium">{formatCurrency(line.lineTotal)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5 border-t border-neutral-200 pt-3 dark:border-neutral-800">
          <Row label="Subtotal" value={formatCurrency(totals.subtotal)} />
          {totals.discount > 0 && <Row label="Discount" value={`-${formatCurrency(totals.discount)}`} />}
          <Row label="Shipping" value={shippingCost === 0 ? "Free" : formatCurrency(shippingCost)} />
          <Row label="Tax" value={formatCurrency(totals.tax)} />
          <Row label="Total" value={formatCurrency(grandTotal)} bold />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={placing}>
          Back
        </Button>
        <Button type="button" onClick={onPlaceOrder} disabled={placing}>
          {placing ? "Placing order…" : "Place order"}
        </Button>
      </div>
    </div>
  );
}

function OrderSuccess({ order }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
      <h1 className="mt-4 text-2xl font-bold">Order placed!</h1>
      <p className="mt-2 text-neutral-500 dark:text-neutral-400">
        Thanks — your order <span className="font-medium text-neutral-900 dark:text-white">{order.id}</span> has been received.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/orders">
          <Button variant="outline">View orders</Button>
        </Link>
        <Link to="/products">
          <Button>Continue shopping</Button>
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "pt-1.5 text-base font-semibold" : "text-neutral-600 dark:text-neutral-300"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
