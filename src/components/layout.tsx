import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { Search, ShoppingBag, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { setupSmoothScroll } from '@/lib/motion';
import { useCart } from '@/lib/cart';
import { CATEGORIES, inr, products, productUrl } from '@/lib/catalog';
import { pill, ProductImage, QtyStepper, useRevealOnScroll } from './kit';
import { Header } from './nav';
import { Footer } from './footer';

function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return products.filter((p) => `${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  const go = (to: string) => { onOpenChange(false); setQ(''); navigate(to); };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 gap-0 rounded-[28px] border-0 bg-card p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">Type a product, brand or category</DialogDescription>
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`); }} className="flex items-center gap-3 border-b border-border px-5">
          <Search className="size-5 text-muted-foreground" strokeWidth={1.6} />
          <label htmlFor="site-search" className="sr-only">Search</label>
          <input
            id="site-search"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Titan, steel belt, kada, perfume"
            className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-2" data-lenis-prevent>
          {q.trim() === '' ? (
            <div className="flex flex-wrap gap-2 p-3">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => go(`/shop?category=${c}`)} className={cn(pill.sm, 'bg-panel hover:bg-border')}>{c}</button>
              ))}
            </div>
          ) : results.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">No products match "{q}". Try a brand like Titan or a category like Belts.</p>
          ) : (
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => go(productUrl(p))} className="flex w-full items-center gap-4 rounded-2xl p-2.5 text-left hover:bg-panel">
                    <ProductImage src={p.images[0]} alt="" className="size-14 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.name}</span>
                      <span className="block text-xs text-muted-foreground">{p.subcategory}</span>
                    </span>
                    <span className="text-sm tabular-nums">{inr(p.price)}</span>
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => go(`/shop?q=${encodeURIComponent(q.trim())}`)} className="w-full p-3 text-left text-sm font-medium underline-offset-4 hover:underline">
                  See all results for "{q.trim()}"
                </button>
              </li>
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function CartLines({ compact }: { compact?: boolean }) {
  const { lines, setQty, setOpen } = useCart();
  return (
    <ul className="flex flex-col gap-3">
      {lines.map(({ product: p, qty, total }) => (
        <li key={p.id} className="flex gap-4 rounded-[20px] bg-card p-2.5">
          <Link to={productUrl(p)} onClick={() => setOpen(false)} className="shrink-0">
            <ProductImage src={p.images[0]} alt={p.name} className={cn('rounded-[14px]', compact ? 'size-20' : 'size-24 sm:size-28')} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-1 pr-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link to={productUrl(p)} onClick={() => setOpen(false)} className="block truncate text-sm font-medium hover:underline underline-offset-4">{p.name}</Link>
                <p className="text-xs text-muted-foreground">{p.subcategory} · {inr(p.price)} each</p>
              </div>
              <p className="text-sm font-medium tabular-nums">{inr(total)}</p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <QtyStepper value={qty} onChange={(n) => setQty(p.id, n)} label={p.name} />
              <button type="button" onClick={() => setQty(p.id, 0)} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CartDrawer() {
  const { open, setOpen, lines, subtotal, count } = useCart();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 bg-background p-0 sm:max-w-md" showCloseButton={false}>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <SheetTitle className="display text-base font-normal">Your bag</SheetTitle>
            <SheetDescription className="text-xs">{count} {count === 1 ? 'item' : 'items'}</SheetDescription>
          </div>
          <button type="button" className={cn(pill.icon, 'size-10')} onClick={() => setOpen(false)} aria-label="Close bag"><X className="size-4" /></button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <ShoppingBag className="size-8 text-muted-foreground" strokeWidth={1.3} />
            <p className="text-sm text-muted-foreground">Your bag is empty. Start with the watch collection.</p>
            <Link to="/shop?category=Watches" onClick={() => setOpen(false)} className={pill.solid}>Shop watches</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 pb-4" data-lenis-prevent>
              <CartLines compact />
            </div>
            <div className="border-t border-border bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-lg font-medium tabular-nums">{inr(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Delivery is confirmed with you on WhatsApp.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link to="/cart" onClick={() => setOpen(false)} className={pill.outline}>View bag</Link>
                <Link to="/checkout" onClick={() => setOpen(false)} className={pill.solid}>Checkout</Link>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function Layout() {
  const [search, setSearch] = useState(false);
  const { pathname } = useLocation();
  const scope = useRevealOnScroll();

  useEffect(() => setupSmoothScroll(), []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Header onSearch={() => setSearch(true)} />
      <main id="main" ref={scope}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <SearchDialog open={search} onOpenChange={setSearch} />
    </>
  );
}
