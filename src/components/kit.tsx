import { useRef, type ComponentProps, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Minus, Plus, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion';
import { inr, productUrl, type Product } from '@/lib/catalog';
import { useCart, MAX_QTY } from '@/lib/cart';

/* Pill buttons: one shape for every interactive control. */
const pillBase = 'press inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-45';
export const pill = {
  solid: cn(pillBase, 'h-11 bg-primary px-6 text-primary-foreground hover:bg-primary/85'),
  outline: cn(pillBase, 'h-11 border border-foreground/80 px-6 hover:bg-foreground hover:text-background'),
  soft: cn(pillBase, 'h-11 bg-card px-6 hover:bg-white'),
  sm: cn(pillBase, 'h-9 px-4 text-[13px]'),
  icon: cn(pillBase, 'size-11 shrink-0 border border-border bg-card hover:border-foreground'),
  iconDark: cn(pillBase, 'size-11 shrink-0 bg-primary text-primary-foreground hover:bg-primary/85'),
};

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('rounded-[28px] bg-panel', className)} {...props} />;
}

export function Container({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8', className)} {...props} />;
}

/** Real listing photos are 9:16 handheld shots with the watch centred; a centred crop keeps the piece in frame. */
export function ProductImage({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn('relative overflow-hidden bg-[oklch(88%_0.004_250)]', className)}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.045]"
      />
    </div>
  );
}

export function ProductCard({ product, className, size = 'md' }: { product: Product; className?: string; size?: 'sm' | 'md' }) {
  const { add } = useCart();
  return (
    <article className={cn('group relative flex flex-col rounded-[20px] bg-card p-2.5 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_oklch(19%_0.006_250/0.35)]', className)}>
      <Link to={productUrl(product)} className="block rounded-[14px] outline-offset-2" aria-label={`${product.name}, ${inr(product.price)}`}>
        <ProductImage src={product.images[0]} alt={product.name} className={cn('rounded-[14px]', size === 'sm' ? 'aspect-square' : 'aspect-[4/5]')} />
      </Link>
      <div className="flex items-end justify-between gap-3 px-1.5 pt-3 pb-1">
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{product.brand ?? product.subcategory}</p>
          <h3 className="truncate text-sm font-medium">
            <Link to={productUrl(product)} className="hover:underline underline-offset-4">{product.name}</Link>
          </h3>
          <p className="mt-1 text-sm tabular-nums">{inr(product.price)}</p>
        </div>
        {product.inStock ? (
          <button type="button" onClick={() => add(product.id)} className={cn(pill.icon, 'size-9')} aria-label={`Add ${product.name} to bag`}>
            <ShoppingBag className="size-4" strokeWidth={1.6} />
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">Sold out</span>
        )}
      </div>
    </article>
  );
}

export function QtyStepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-11 items-center rounded-full border border-border bg-card" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className="press grid size-11 place-items-center rounded-full disabled:opacity-35" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="press grid size-11 place-items-center rounded-full disabled:opacity-35" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function ArrowLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cn('group/al inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline', className)}>
      {children}
      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/al:-translate-y-0.5 group-hover/al:translate-x-0.5" />
    </Link>
  );
}

/**
 * Scroll reveal for static section blocks marked [data-reveal] inside the routed page.
 * Hidden state comes from CSS only when motion is allowed, so content is always visible without JS.
 */
export function useRevealOnScroll() {
  const scope = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useGSAP(() => {
    if (!document.documentElement.classList.contains('motion-ok')) return;
    const triggers = ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
    });
    return () => triggers.forEach((t) => t.kill());
  }, { scope, dependencies: [pathname], revertOnUpdate: true });
  return scope;
}
