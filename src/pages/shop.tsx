import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { gsap, scrollToY, useGSAP } from '@/lib/motion';
import { CATEGORIES, inr, products, productUrl, type Product } from '@/lib/catalog';
import { Container, Panel, pill, ProductCard } from '@/components/kit';

/* ---------- filter model ---------- */
type Filters = { category: string; style: string; brand: string; price: string; q: string; sort: string };
type Key = keyof Filters;

const PRICES = [
  { key: '0-2000', label: 'Under ₹2,000' },
  { key: '2000-10000', label: '₹2,000 to ₹10,000' },
  { key: '10000-20000', label: '₹10,000 to ₹20,000' },
  { key: '20000-', label: 'Above ₹20,000' },
];
const SORTS = [
  { key: 'featured', label: 'Featured' },
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
];
const INTRO: Record<string, string> = {
  '': 'Every piece currently listed at the Royal Arcade store, with prices in rupees.',
  Watches: 'Diamond-set, premium steel and leather, and ladies watches.',
  Accessories: 'Jewellery, leather belts and perfumes to wear with your watch.',
  Jewellery: 'Ceramic bracelets, steel kada and Italian chains.',
  Belts: 'Auto lock and press lock leather belts.',
  Perfumes: 'Everyday and evening fragrances.',
};
const PAGE = 12;

/** "Accessories" is every non-watch category; other values match the category exactly. */
const inCategory = (p: Product, cat: string) => !cat || (cat === 'Accessories' ? p.category !== 'Watches' : p.category === cat);

/** Does a product pass the filters? `skip` ignores one facet, which gives faceted counts. */
function matches(p: Product, f: Filters, skip?: Key) {
  const t = f.q.trim().toLowerCase();
  const [min, max] = f.price ? f.price.split('-').map((n) => (n ? Number(n) : undefined)) : [];
  return (skip === 'category' || inCategory(p, f.category))
    && (skip === 'style' || !f.style || p.subcategory === f.style)
    && (skip === 'brand' || !f.brand || p.brand === f.brand)
    && (skip === 'price' || ((min === undefined || p.price >= min) && (max === undefined || p.price < max)))
    && (skip === 'q' || !t || `${p.name} ${p.subcategory} ${p.category} ${p.description}`.toLowerCase().includes(t));
}
const countWhere = (f: Filters, skip: Key, test: (p: Product) => boolean) => products.filter((p) => matches(p, f, skip) && test(p)).length;

/* ---------- hero: animated product deck ---------- */
const SLOTS = [
  { xPercent: 0, y: 0, rotation: 0, scale: 1, opacity: 1 },
  { xPercent: -24, y: 14, rotation: -8, scale: 0.9, opacity: 1 },
  { xPercent: 24, y: 22, rotation: 8, scale: 0.84, opacity: 1 },
  { xPercent: 0, y: 30, rotation: 0, scale: 0.78, opacity: 0 },
];
const slot = (i: number) => SLOTS[Math.min(i, SLOTS.length - 1)];

function Deck({ items }: { items: Product[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);

  useGSAP(() => {
    const cards = gsap.utils.toArray<HTMLElement>('[data-deck-card]');
    let order = cards.map((_, i) => i);
    const place = (animate: boolean) => order.forEach((c, s) => {
      const props = { ...slot(s), zIndex: cards.length - s };
      if (animate) gsap.to(cards[c], { ...props, duration: 1.1, ease: 'expo.out' });
      else gsap.set(cards[c], props);
    });
    place(false);
    if (!document.documentElement.classList.contains('motion-ok') || cards.length < 2) return;

    gsap.from(cards, { y: 60, opacity: 0, rotation: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 });

    // Cycle: front card slides away and returns to the back of the deck.
    const cycle = () => {
      const first = order[0];
      gsap.to(cards[first], {
        xPercent: 70, rotation: 14, opacity: 0, duration: 0.55, ease: 'power3.in',
        onComplete: () => {
          order = [...order.slice(1), first];
          gsap.set(cards[first], { ...slot(order.length - 1), zIndex: 0 });
          place(true);
          setFront(order[0]);
          timer.restart(true);
        },
      });
    };
    const timer = gsap.delayedCall(3.4, cycle);

    // Pause while hovered, off-screen or in a background tab.
    const el = stage.current!;
    let hovered = false, visible = true;
    const sync = () => (hovered || !visible || document.hidden ? timer.pause() : timer.resume());
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(el);

    // Pointer tilt, driven outside React render.
    const rx = gsap.quickTo(tilt.current, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(tilt.current, 'rotationY', { duration: 0.8, ease: 'power3' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 16);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    const enter = () => { hovered = true; sync(); };
    const leave = () => { hovered = false; rx(0); ry(0); sync(); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
    };
  }, { scope: stage });

  const current = items[front] ?? items[0];
  if (!current) return null;

  return (
    <div ref={stage} className="relative mx-auto aspect-square w-full max-w-[340px] md:max-w-[460px] [perspective:1200px]">
      {/* bezel ring + soft spotlight */}
      <div aria-hidden className="absolute inset-[2%] rounded-full bg-[radial-gradient(circle,oklch(99%_0.001_250)_0%,transparent_68%)]" />
      <div aria-hidden className="bezel-tick absolute inset-[2%]">
        <span className="bezel" />
        <span className="bezel-major" />
      </div>
      <span aria-hidden className="absolute top-[2%] left-1/2 h-[7%] w-[3px] -translate-x-1/2 rounded-full bg-accent" />

      <div ref={tilt} className="absolute inset-0 [transform-style:preserve-3d]">
        {items.map((p, i) => (
          <Link
            key={p.id}
            to={productUrl(p)}
            data-deck-card
            tabIndex={i === front ? 0 : -1}
            aria-hidden={i !== front}
            aria-label={`${p.name}, ${inr(p.price)}`}
            className="absolute top-[16%] left-[25%] aspect-[4/5] w-1/2 overflow-hidden rounded-[22px] bg-card p-1.5 shadow-[0_30px_60px_-30px_oklch(19%_0.006_250/0.55)] will-change-transform"
          >
            <img src={p.images[0]} alt="" className="size-full rounded-[17px] object-cover" />
          </Link>
        ))}
      </div>

      {/* caption follows the front card */}
      <Link to={productUrl(current)} className="absolute right-0 bottom-[4%] left-0 z-20 mx-auto flex w-fit max-w-[90%] items-center gap-3 rounded-full bg-card/90 py-1.5 pr-1.5 pl-5 shadow-[0_0_0_1px_var(--border),0_14px_30px_-20px_oklch(19%_0.006_250/0.5)] backdrop-blur">
        <span key={current.id} className="min-w-0 animate-in fade-in-0 slide-in-from-bottom-1 duration-500 motion-reduce:animate-none">
          <span className="block truncate text-sm font-medium">{current.name}</span>
          <span className="block text-xs text-muted-foreground tabular-nums">{inr(current.price)}</span>
        </span>
        <span className={cn(pill.iconDark, 'size-9')} aria-hidden><ArrowUpRight className="size-4" /></span>
      </Link>
    </div>
  );
}

/* ---------- segmented category control with sliding indicator ---------- */
function Segmented({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
      setInd(el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 }); // e.g. "Accessories" has no pill
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [value]);

  return (
    <div ref={wrap} role="group" aria-label="Category" className="no-scrollbar relative flex max-w-full overflow-x-auto rounded-full bg-panel p-1">
      <span aria-hidden className="absolute top-1 bottom-1 left-0 rounded-full bg-primary transition-[transform,width,opacity] data-[off=true]:opacity-0 duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none" data-off={ind.w === 0} style={{ transform: `translateX(${ind.x}px)`, width: ind.w }} />
      {['', ...CATEGORIES].map((c) => (
        <button key={c || 'all'} type="button" aria-pressed={value === c} onClick={() => onChange(c)}
          className={cn('relative z-10 h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-300', value === c ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
          {c || 'All'}
        </button>
      ))}
    </div>
  );
}

/* ---------- filter panel ---------- */
function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-t border-border first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

function OptionRow({ label, count, on, onClick }: { label: string; count: number; on: boolean; onClick: () => void }) {
  const disabled = count === 0 && !on;
  return (
    <button type="button" role="checkbox" aria-checked={on} disabled={disabled} onClick={onClick}
      className={cn('press flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-sm transition-colors disabled:opacity-40', on ? 'bg-panel font-medium' : 'hover:bg-panel/70')}>
      <span className={cn('grid size-5 shrink-0 place-items-center rounded-full border transition-colors', on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card')}>
        {on && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
    </button>
  );
}

function FilterPanel({ f, set, activeCount, clear, bare }: { f: Filters; set: (p: Partial<Filters>) => void; activeCount: number; clear: () => void; bare?: boolean }) {
  const [allBrands, setAllBrands] = useState(false);
  const styles = [...new Set(products.filter((p) => inCategory(p, f.category)).map((p) => p.subcategory))];
  const brandNames = [...new Set(products.filter((p) => p.brand).map((p) => p.brand!))]
    .map((b) => ({ b, n: countWhere(f, 'brand', (p) => p.brand === b) }))
    .sort((a, z) => z.n - a.n || a.b.localeCompare(z.b));
  const showBrands = !f.category || f.category === 'Watches';
  const visibleBrands = allBrands ? brandNames : brandNames.slice(0, 6);

  return (
    <div className={cn(!bare && 'rounded-[28px] bg-card p-2 shadow-[0_0_0_1px_var(--border)]')}>
      <div className={cn('flex items-center justify-between px-3 pt-3 pb-2', bare && activeCount === 0 && 'hidden')}>
        <p className={cn('display text-sm', bare && 'invisible')}>Filters{activeCount > 0 && <span className="ml-2 inline-grid size-5 place-items-center rounded-full bg-accent align-middle font-sans text-[11px] text-accent-foreground">{activeCount}</span>}</p>
        {activeCount > 0 && <button type="button" onClick={clear} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Clear all</button>}
      </div>

      <Section title="Style">
        {styles.map((s) => (
          <OptionRow key={s} label={s} count={countWhere(f, 'style', (p) => p.subcategory === s)} on={f.style === s} onClick={() => set({ style: f.style === s ? '' : s })} />
        ))}
      </Section>

      {showBrands && (
        <Section title="Brand">
          {visibleBrands.map(({ b, n }) => (
            <OptionRow key={b} label={b} count={n} on={f.brand === b} onClick={() => set({ brand: f.brand === b ? '' : b })} />
          ))}
          {brandNames.length > 6 && (
            <button type="button" onClick={() => setAllBrands((v) => !v)} className="mt-1 px-3 text-sm font-medium underline-offset-4 hover:underline">
              {allBrands ? 'Show fewer' : `Show all ${brandNames.length} brands`}
            </button>
          )}
        </Section>
      )}

      <Section title="Price">
        <div className="grid grid-cols-2 gap-2 px-1">
          {PRICES.map((r) => {
            const on = f.price === r.key;
            const n = countWhere(f, 'price', (p) => matches(p, { ...f, price: r.key }));
            return (
              <button key={r.key} type="button" aria-pressed={on} disabled={n === 0 && !on} onClick={() => set({ price: on ? '' : r.key })}
                className={cn('press flex flex-col items-start gap-1 rounded-[14px] border p-3 text-left transition-colors disabled:opacity-40', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-foreground')}>
                <span className="text-[13px] leading-tight font-medium">{r.label}</span>
                <span className={cn('text-xs tabular-nums', on ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{n} pieces</span>
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

/* ---------- pagination ---------- */
/** 1 … 4 5 6 … 9 style list: first, last, current ±1. */
export function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  if (page <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => keep.add(n));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i && n - sorted[i - 1] > 1 ? (['…', n] as const) : [n]));
}

function Pagination({ page, pages, total, onChange }: { page: number; pages: number; total: number; onChange: (n: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLElement>('[aria-current="page"]');
      setInd(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [page, pages]);

  const from = (page - 1) * PAGE + 1;
  const to = Math.min(total, page * PAGE);
  const arrow = 'press grid size-11 place-items-center rounded-full border border-border bg-card transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-35';

  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <button type="button" className={arrow} onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">
          <ArrowLeft className="size-4" />
        </button>

        <div ref={wrap} className="relative hidden items-center rounded-full bg-panel p-1 sm:flex">
          {ind && (
            <span aria-hidden className="absolute top-1 bottom-1 left-0 rounded-full bg-primary shadow-[0_8px_20px_-10px_oklch(19%_0.006_250/0.6)] transition-[transform,width] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
              style={{ transform: `translateX(${ind.x}px)`, width: ind.w }} />
          )}
          {pageList(page, pages).map((n, i) =>
            n === '…' ? (
              <span key={`gap-${i}`} className="grid h-9 w-7 place-items-center text-sm text-muted-foreground" aria-hidden>…</span>
            ) : (
              <button key={n} type="button" onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`}
                className={cn('relative z-10 h-9 min-w-9 rounded-full px-3 text-sm font-medium tabular-nums transition-colors duration-300', n === page ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                {n}
              </button>
            ),
          )}
        </div>
        <p className="min-w-24 text-center text-sm tabular-nums sm:hidden" aria-live="polite">Page {page} of {pages}</p>

        <button type="button" className={cn(arrow, 'border-transparent bg-primary text-primary-foreground hover:bg-primary/85')} onClick={() => onChange(page + 1)} disabled={page === pages} aria-label="Next page">
          <ArrowRight className="size-4" />
        </button>
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">Showing {from}-{to} of {total}</p>
    </nav>
  );
}

/* ---------- page ---------- */
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const f: Filters = {
    category: params.get('category') ?? '',
    style: params.get('style') ?? '',
    brand: params.get('brand') ?? '',
    price: params.get('price') ?? '',
    q: params.get('q') ?? '',
    sort: params.get('sort') ?? 'featured',
  };
  const [sheet, setSheet] = useState(false);
  const [qDraft, setQDraft] = useState(f.q);
  useEffect(() => setQDraft(f.q), [f.q]);
  const grid = useRef<HTMLUListElement>(null);

  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    if (patch.category !== undefined) { next.style = ''; if (patch.category && patch.category !== 'Watches') next.brand = ''; }
    const sp = new URLSearchParams();
    (Object.keys(next) as Key[]).forEach((k) => { const v = next[k]; if (v && !(k === 'sort' && v === 'featured')) sp.set(k, v); });
    setParams(sp, { replace: true, preventScrollReset: true }); // filter change drops ?page, back to page 1
    const top = grid.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) scrollToY(window.scrollY + top - 190); // scrolled past the grid: bring its top back
  };
  const clear = () => set({ style: '', brand: '', price: '', q: '' });

  const filterKey = [f.category, f.style, f.brand, f.price, f.q, f.sort].join('|');
  const results = useMemo(() => {
    const list = products.filter((p) => matches(p, f));
    if (f.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (f.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (f.sort === 'newest') list.sort((a, b) => b.id.localeCompare(a.id));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  // Deck shows up to 5 distinct pieces from the current results (falls back to the category).
  const deck = useMemo(() => {
    const src = results.length ? results : products.filter((p) => inCategory(p, f.category));
    return src.filter((p, i, all) => all.findIndex((x) => x.name === p.name && x.price === p.price) === i).slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1));
  const pageItems = results.slice((page - 1) * PAGE, page * PAGE);
  const lastPage = useRef(page);

  const goPage = (n: number) => {
    if (n < 1 || n > pages || n === page) return;
    const sp = new URLSearchParams(params);
    if (n === 1) sp.delete('page'); else sp.set('page', String(n));
    setParams(sp, { preventScrollReset: true }); // a history entry per page, so Back works
    const top = grid.current?.getBoundingClientRect().top ?? 0;
    scrollToY(window.scrollY + top - 190); // land just under the sticky toolbar
  };

  // New cards slide in from the direction of travel (pages) or rise in (filters); cards that stay put do not move.
  useGSAP(() => {
    const dir = Math.sign(page - lastPage.current);
    lastPage.current = page;
    if (!document.documentElement.classList.contains('motion-ok')) return;
    const fresh = gsap.utils.toArray<HTMLElement>('[data-card]:not([data-in])');
    fresh.forEach((el) => (el.dataset.in = '1'));
    if (fresh.length) gsap.from(fresh, { opacity: 0, x: dir * 40, y: dir ? 0 : 24, duration: 0.7, ease: 'expo.out', stagger: 0.035, clearProps: 'opacity,transform' });
  }, { scope: grid, dependencies: [filterKey, page] });

  const activeCount = [f.style, f.brand, f.price, f.q].filter(Boolean).length;
  const title = f.brand || f.style || f.category || 'The collection';
  const prices = results.map((p) => p.price);
  const brandCount = new Set(results.map((p) => p.brand).filter(Boolean)).size;
  const chips: [Key, string][] = ([['style', f.style], ['brand', f.brand], ['price', PRICES.find((p) => p.key === f.price)?.label ?? ''], ['q', f.q && `"${f.q}"`]] as [Key, string][]).filter(([, v]) => v);

  return (
    <>
      {/* ---------- hero ---------- */}
      <Panel className="mx-2 overflow-hidden sm:mx-3">
        <Container className="grid items-center gap-6 py-10 md:grid-cols-12 md:py-6">
          <div className="md:col-span-6 lg:col-span-6">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link to="/" className="hover:text-foreground">Home</Link><span>/</span>
              <button type="button" onClick={() => set({ category: '', style: '', brand: '', price: '', q: '' })} className="hover:text-foreground">Shop</button>
              {f.category && <><span>/</span><span className="text-foreground">{f.category}</span></>}
            </nav>
            <h1 key={title} className="display mt-5 animate-in fade-in-0 slide-in-from-bottom-2 text-[clamp(2rem,4.6vw,3.9rem)] leading-[1.05] duration-700 motion-reduce:animate-none">{title}</h1>
            <p className="mt-4 max-w-md text-muted-foreground">{INTRO[f.category] ?? INTRO['']}</p>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6">
              <div><dt className="text-xs text-muted-foreground">Pieces</dt><dd className="display mt-1 text-xl tabular-nums">{results.length}</dd></div>
              <div><dt className="text-xs text-muted-foreground">From</dt><dd className="display mt-1 text-xl tabular-nums">{prices.length ? inr(Math.min(...prices)) : '-'}</dd></div>
              <div><dt className="text-xs text-muted-foreground">{brandCount ? 'Brands' : 'Styles'}</dt><dd className="display mt-1 text-xl tabular-nums">{brandCount || new Set(results.map((p) => p.subcategory)).size}</dd></div>
            </dl>
          </div>
          <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">
            <Deck key={deck.map((p) => p.id).join()} items={deck} />
          </div>
        </Container>
      </Panel>

      {/* ---------- sticky toolbar ---------- */}
      <div className="sticky top-[72px] z-30 mt-1 bg-gradient-to-b from-background from-70% to-background/0 pt-2 pb-3 sm:top-[76px]">
        <Container>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Segmented value={f.category} onChange={(category) => set({ category })} />
            <div className="flex items-center gap-2">
              <form role="search" className="relative min-w-0 flex-1 lg:w-64 lg:flex-none" onSubmit={(e) => { e.preventDefault(); set({ q: qDraft.trim() }); }}>
                <label htmlFor="shop-q" className="sr-only">Search products</label>
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                <input id="shop-q" type="search" value={qDraft} onChange={(e) => setQDraft(e.target.value)} onBlur={() => qDraft.trim() !== f.q && set({ q: qDraft.trim() })}
                  placeholder="Search the collection" className="h-11 w-full rounded-full border border-border bg-card pr-4 pl-10 text-sm outline-none transition-colors focus:border-foreground" />
              </form>
              <div className="relative">
                <label htmlFor="shop-sort" className="sr-only">Sort by</label>
                <select id="shop-sort" value={f.sort} onChange={(e) => set({ sort: e.target.value })}
                  className="h-11 cursor-pointer appearance-none rounded-full border border-border bg-card pr-10 pl-4 text-sm outline-none transition-colors hover:border-foreground focus:border-foreground">
                  {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <button type="button" onClick={() => setSheet(true)} className={cn(pill.sm, 'h-11 border border-border bg-card px-4 lg:hidden')}>
                <SlidersHorizontal className="size-4" /><span className="hidden sm:inline">Filters</span>
                {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] text-accent-foreground">{activeCount}</span>}
              </button>
            </div>
          </div>
        </Container>
      </div>

      {/* ---------- body ---------- */}
      <Container className="pt-4 pb-16 md:pb-24">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-[160px] max-h-[calc(100dvh-180px)] overflow-y-auto no-scrollbar" data-lenis-prevent>
              <FilterPanel f={f} set={set} activeCount={activeCount} clear={clear} />
            </div>
          </aside>

          <div>
            <div className="mb-5 flex min-h-8 flex-wrap items-center gap-2 text-sm">
              <p className="mr-2 text-muted-foreground" aria-live="polite"><span className="text-foreground tabular-nums">{results.length}</span> {results.length === 1 ? 'piece' : 'pieces'}</p>
              {chips.map(([k, v]) => (
                <button key={k} type="button" onClick={() => set({ [k]: '' } as Partial<Filters>)} className={cn(pill.sm, 'h-8 gap-1.5 bg-panel animate-in fade-in-0 zoom-in-95 duration-300 hover:bg-border')} aria-label={`Remove filter ${v}`}>
                  {v} <X className="size-3.5" />
                </button>
              ))}
              {chips.length > 1 && <button type="button" onClick={clear} className="text-sm underline underline-offset-4">Clear all</button>}
            </div>

            {results.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-[28px] bg-panel px-6 py-20 text-center">
                <p className="display text-lg">Nothing matches yet</p>
                <p className="max-w-sm text-sm text-muted-foreground">Try a different brand or price, or ask the store on WhatsApp. New pieces arrive regularly.</p>
                <button type="button" onClick={() => set({ category: '', style: '', brand: '', price: '', q: '' })} className={pill.solid}>Reset filters</button>
              </div>
            ) : (
              <>
                <ul ref={grid} className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {pageItems.map((p) => <li key={p.id} data-card className="min-w-0"><ProductCard product={p} className="h-full" /></li>)}
                </ul>
                {pages > 1 && <Pagination page={page} pages={pages} total={results.length} onChange={goPage} />}
              </>
            )}
          </div>
        </div>
      </Container>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-[28px] bg-background p-0" showCloseButton={false}>
          <div className="flex items-center justify-between px-5 py-4">
            <SheetTitle className="display text-base font-normal">Filters</SheetTitle>
            <SheetDescription className="sr-only">Narrow the product list</SheetDescription>
            <button type="button" className={cn(pill.icon, 'size-10')} onClick={() => setSheet(false)} aria-label="Close filters"><X className="size-4" /></button>
          </div>
          <div className="overflow-y-auto px-4 pb-4" data-lenis-prevent><FilterPanel bare f={f} set={set} activeCount={activeCount} clear={clear} /></div>
          <div className="border-t border-border px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => setSheet(false)} className={cn(pill.solid, 'w-full')}>Show {results.length} pieces</button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
