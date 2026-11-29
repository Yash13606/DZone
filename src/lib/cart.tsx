import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getProduct, type Product } from './catalog';

export type CartItem = { id: string; qty: number };
export type CartLine = { product: Product; qty: number; total: number };
export const MAX_QTY = 10;

const KEY = 'dzone.cart.v1';

/** Only IDs and quantities are stored; prices always come from the catalogue. Unknown IDs are dropped. */
export function priceCart(items: CartItem[]) {
  const lines: CartLine[] = [];
  for (const { id, qty } of items) {
    const product = getProduct(id);
    const q = Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
    if (product && product.inStock && q > 0) lines.push({ product, qty: q, total: product.price * q });
  }
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return { lines, subtotal, count };
}

export function addItem(items: CartItem[], id: string, qty = 1): CartItem[] {
  const existing = items.find((i) => i.id === id);
  if (!existing) return [...items, { id, qty: Math.min(MAX_QTY, qty) }];
  return items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
}

export function setItemQty(items: CartItem[], id: string, qty: number): CartItem[] {
  if (qty <= 0) return items.filter((i) => i.id !== id);
  return items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i));
}

function load(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((i) => typeof i?.id === 'string' && typeof i?.qty === 'number') : [];
  } catch {
    return [];
  }
}

type CartCtx = ReturnType<typeof priceCart> & {
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: cart lives for the session */ }
  }, [items]);

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(load());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<CartCtx>(() => ({
    ...priceCart(items),
    add: (id, qty = 1) => { setItems((s) => addItem(s, id, qty)); setOpen(true); },
    setQty: (id, qty) => setItems((s) => setItemQty(s, id, qty)),
    clear: () => setItems([]),
    open,
    setOpen,
  }), [items, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}
