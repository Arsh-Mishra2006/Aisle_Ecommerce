import { delay } from "./api.js";
import { generateOrderId } from "../utils/format.js";

const ORDERS_KEY = "orders";

function readAllOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
}

function writeAllOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export async function createOrder({ userId, items, address, shippingMethod, payment, totals, coupon }) {
  await delay(500);
  const order = {
    id: generateOrderId(),
    userId,
    items,
    address,
    shippingMethod,
    payment: { method: payment.method, last4: payment.last4 || null },
    totals,
    coupon: coupon || null,
    status: "Processing",
    createdAt: new Date().toISOString(),
  };
  const orders = readAllOrders();
  writeAllOrders([order, ...orders]);
  return order;
}

export async function fetchOrders(userId) {
  await delay(300);
  return readAllOrders().filter((o) => o.userId === userId);
}

export async function fetchOrderById(orderId) {
  await delay(200);
  return readAllOrders().find((o) => o.id === orderId) || null;
}
