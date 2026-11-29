import { inr, STORE, waLink } from './catalog';
import { priceCart, type CartItem } from './cart';

export type Customer = {
  name: string; phone: string; email: string;
  address: string; city: string; state: string; pincode: string;
  fulfilment: 'delivery' | 'pickup'; note: string;
};

export type OrderRequest = {
  ref: string; createdAt: string; customer: Customer;
  lines: { id: string; name: string; price: number; qty: number }[];
  subtotal: number;
};

const KEY = 'dzone.orders.v1';

/** Field-level validation; returns a map of field -> message. Empty map = valid. */
export function validateCustomer(c: Customer) {
  const e: Partial<Record<keyof Customer, string>> = {};
  if (c.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!/^(\+?91)?[6-9]\d{9}$/.test(c.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a 10-digit Indian mobile number.';
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = 'Enter a valid email or leave it empty.';
  if (c.fulfilment === 'delivery') {
    if (c.address.trim().length < 8) e.address = 'Enter house, street and area.';
    if (c.city.trim().length < 2) e.city = 'Enter your city.';
    if (c.state.trim().length < 2) e.state = 'Enter your state.';
    if (!/^[1-9]\d{5}$/.test(c.pincode.trim())) e.pincode = 'Enter a 6-digit PIN code.';
  }
  return e;
}

export function createOrder(items: CartItem[], customer: Customer, now = new Date()): OrderRequest {
  const { lines, subtotal } = priceCart(items);
  if (!lines.length) throw new Error('Cart is empty');
  const ref = 'DZ-' + now.getTime().toString(36).toUpperCase().slice(-6);
  return {
    ref, createdAt: now.toISOString(), customer, subtotal,
    lines: lines.map((l) => ({ id: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
  };
}

export function orderMessage(o: OrderRequest) {
  const c = o.customer;
  return [
    `Hello ${STORE.name}, I would like to place an order.`,
    `Order request: ${o.ref}`,
    '',
    ...o.lines.map((l) => `${l.qty} x ${l.name} (${l.id}) = ${inr(l.price * l.qty)}`),
    `Subtotal: ${inr(o.subtotal)}`,
    '',
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    c.email ? `Email: ${c.email}` : null,
    c.fulfilment === 'pickup'
      ? 'Collection: I will collect from the Royal Arcade store.'
      : `Deliver to: ${c.address}, ${c.city}, ${c.state} ${c.pincode}`,
    c.note ? `Note: ${c.note}` : null,
  ].filter((l) => l !== null).join('\n');
}

export const orderWhatsApp = (o: OrderRequest) => waLink(orderMessage(o));

export function saveOrder(o: OrderRequest) {
  try {
    const all = loadOrders().filter((x) => x.ref !== o.ref);
    localStorage.setItem(KEY, JSON.stringify([o, ...all].slice(0, 20)));
  } catch { /* storage blocked: the result page still receives the order via navigation state */ }
}

export function loadOrders(): OrderRequest[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}
