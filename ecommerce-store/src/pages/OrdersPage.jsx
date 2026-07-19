import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronDown, ChevronUp } from "lucide-react";
import { useAuthStore } from "../store/authStore.js";
import { fetchOrders } from "../services/orderService.js";
import { formatCurrency, formatDate } from "../utils/format.js";
import EmptyState from "../components/EmptyState.jsx";
import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import Breadcrumbs from "../components/Breadcrumbs.jsx";

const STATUS_VARIANT = {
  Delivered: "best",
  Processing: "new",
  Pending: "neutral",
  Cancelled: "out",
};

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetchOrders(user.id).then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <Breadcrumbs trail={[{ label: "Orders" }]} />
      <h1 className="text-2xl font-bold">Order History</h1>

      {!loading && orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Orders you place will show up here with tracking status."
          action={
            <Link to="/products">
              <Button className="mt-2">Start shopping</Button>
            </Link>
          }
        />
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const isOpen = expanded === order.id;
            return (
              <div key={order.id} className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
                <button
                  onClick={() => setExpanded(isOpen ? null : order.id)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left"
                >
                  <div>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-xs text-neutral-400">Placed {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_VARIANT[order.status] || "neutral"}>{order.status}</Badge>
                    <span className="text-sm font-semibold">{formatCurrency(order.totals.grandTotal)}</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-neutral-200 p-4 dark:border-neutral-800">
                    <div className="space-y-3">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          <div className="flex-1">
                            <p className="line-clamp-1 text-sm">{item.title}</p>
                            <p className="text-xs text-neutral-400">
                              Qty {item.quantity} {item.color ? `· ${item.color}` : ""} {item.size ? `· ${item.size}` : ""}
                            </p>
                          </div>
                          <p className="text-sm font-medium">{formatCurrency(item.unitPrice * item.quantity)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 grid gap-1 border-t border-neutral-200 pt-3 text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                      <p>
                        Shipping to: {order.address?.fullName}, {order.address?.city}, {order.address?.state}
                      </p>
                      <p>Payment: {order.payment?.method === "card" ? `Card ending in ${order.payment.last4 || "----"}` : "Cash on Delivery"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
