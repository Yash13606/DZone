import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, ArrowUpRight, Crown, Gem, MapPin, Menu, MessageCircle, Search, ShoppingBag, Sparkles, SprayCan, RectangleHorizontal, Store, Watch, X, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useCart } from '@/lib/cart';
import { brands, inr, newest, products, productUrl, STORE, waLink } from '@/lib/catalog';
import { pill } from './kit';

/* ---------- menu data, derived from the real catalogue ---------- */
type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;
type Item = { label: string; sub: string; to: string; icon?: Icon; mono?: string; image: string; blurb: string; external?: boolean };
type Card = { title: string; label: string; to: string; image: string; external?: boolean };
type Group = { key: string; label: string; to: string; heading: string; items: Item[]; all?: { label: string; to: string }; cards?: Card[] };

function rangeBlurb(list: typeof products, tail: string) {
  const prices = list.map((p) => p.price);
  return `${list.length} pieces, ${inr(Math.min(...prices))} to ${inr(Math.max(...prices))}. ${tail}`;
}

const style = (label: string, sub: string, icon: Icon): Item => {
  const list = products.filter((p) => p.subcategory === label);
  return { label, sub, icon, image: list[0].images[0], to: `/shop?category=Watches&style=${encodeURIComponent(label)}`, blurb: rangeBlurb(list, 'Try any of them on at the Royal Arcade store.') };
};
const category = (label: string, sub: string, icon: Icon, image: string): Item => {
  const list = products.filter((p) => p.category === label);
  return { label, sub, icon, image, to: `/shop?category=${label}`, blurb: rangeBlurb(list, 'Easy to add alongside a watch.') };
};

const latest = newest.find((p) => p.category === 'Watches')!;

const GROUPS: Group[] = [
  {
    key: 'watches', label: 'Watches', to: '/shop?category=Watches', heading: 'Watch collections',
    items: [
      style('Diamond Watches', 'Stone-set dials and bezels', Gem),
      style('Premium Watches', 'Steel, silicone and leather', Watch),
      style('Ladies Watches', 'Slim cases and bracelet straps', Sparkles),
    ],
    all: { label: 'Shop all watches', to: '/shop?category=Watches' },
  },
  {
    key: 'accessories', label: 'Accessories', to: '/shop?category=Accessories', heading: 'Beyond the watch',
    items: [
      category('Jewellery', 'Chains, kada and bracelets', Crown, '/brand/heroImage4-crop.webp'),
      category('Belts', 'Auto lock and press lock leather', RectangleHorizontal, '/brand/heroImage3-crop.webp'),
      category('Perfumes', 'Everyday and evening fragrances', SprayCan, '/brand/heroImage2-crop.webp'),
    ],
    all: { label: 'Shop all accessories', to: '/shop?category=Accessories' },
  },
  {
    key: 'brands', label: 'Brands', to: '/shop?category=Watches', heading: 'Most asked-for brands',
    items: brands.slice(0, 5).map((b) => {
      const list = products.filter((p) => p.brand === b.name);
      return {
        label: b.name, sub: `${b.count} pieces`, mono: b.name.split(' ').map((w) => w[0]).join('').slice(0, 2),
        image: list[0].images[0], to: `/shop?category=Watches&brand=${encodeURIComponent(b.name)}`,
        blurb: rangeBlurb(list, `See every ${b.name} piece in the shop.`),
      };
    }),
    all: { label: 'Shop all brands', to: '/shop?category=Watches' },
  },
  {
    key: 'store', label: 'Store', to: '/about', heading: 'DZONE Collection',
    items: [
      { label: 'About DZONE', sub: 'Since 2016 in Royal Arcade', icon: Store, to: '/about', image: '', blurb: '' },
      { label: 'Visit the store', sub: STORE.hours, icon: MapPin, to: '/contact', image: '', blurb: '' },
      { label: 'WhatsApp us', sub: STORE.phone, icon: MessageCircle, to: waLink('Hello DZONE COLLECTION, I have an enquiry regarding your collection.'), external: true, image: '', blurb: '' },
    ],
    cards: [
      { title: latest.name, label: `Just added, ${inr(latest.price)}`, to: productUrl(latest), image: latest.images[0] },
      { title: 'Royal Arcade, Surat', label: 'Get directions', to: STORE.maps, image: '/brand/heroImage1-crop.webp', external: true },
    ],
  },
];

/* ---------- small pieces ---------- */
export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label="DZONE Collection home">
      <img src="/brand/logo.png" alt="" width={34} height={34} className="size-[34px] rounded-[9px]" />
      <span className="display text-[15px] tracking-[0.08em]">DZONE</span>
    </Link>
  );
}

function SmartLink({ to, external, className, children, ...rest }: { to: string; external?: boolean; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLAnchorElement>) {
  return external
    ? <a href={to} target="_blank" rel="noreferrer" className={className} {...rest}>{children}</a>
    : <Link to={to} className={className} {...rest}>{children}</Link>;
}

function IconTile({ item, active }: { item: Item; active?: boolean }) {
  const I = item.icon;
  return (
    <span className={cn('grid size-11 shrink-0 place-items-center rounded-[14px] border transition-colors', active ? 'border-transparent bg-primary text-primary-foreground' : 'border-border bg-card')}>
      {I ? <I className="size-[18px]" strokeWidth={1.6} /> : <span className="display text-[11px]">{item.mono}</span>}
    </span>
  );
}

function FeatureCard({ card, className }: { card: Card; className?: string }) {
  return (
    <SmartLink to={card.to} external={card.external} className={cn('group/card flex flex-col overflow-hidden rounded-[20px] bg-card shadow-[0_0_0_1px_var(--border),0_18px_40px_-28px_oklch(19%_0.006_250/0.45)]', className)}>
      <span className="relative block aspect-[16/10] overflow-hidden bg-panel">
        <img src={card.image} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-[1.05]" />
        <span className="absolute inset-0 bg-gradient-to-t from-[oklch(14%_0.006_250/0.7)] to-transparent" />
        <span className="absolute inset-x-4 bottom-3 truncate text-[15px] font-medium text-primary-foreground">{card.title}</span>
      </span>
      <span className="flex items-center justify-between gap-3 px-4 py-3 text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
        <span className="truncate">{card.label}</span>
        <ArrowUpRight className="size-3.5 shrink-0 transition-transform group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5" />
      </span>
    </SmartLink>
  );
}

function MegaPanel({ group, onNavigate }: { group: Group; onNavigate: () => void }) {
  const [active, setActive] = useState(0);
  const item = group.items[active];
  const cards = group.cards ?? [{ title: item.label, label: `Shop ${item.label}`, to: item.to, image: item.image }];

  return (
    <div className="grid gap-8 px-6 pt-7 pb-8 lg:grid-cols-12 lg:px-10">
      <div className="lg:col-span-4">
        <p className="px-3 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">{group.heading}</p>
        <ul className="mt-3 flex flex-col gap-1">
          {group.items.map((it, i) => (
            <li key={it.label}>
              <SmartLink
                to={it.to}
                external={it.external}
                onClick={onNavigate}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn('flex items-center gap-4 rounded-[18px] p-3 transition-colors', i === active ? 'bg-panel' : 'hover:bg-panel/60')}
              >
                <IconTile item={it} active={i === active} />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-medium">{it.label}</span>
                  <span className="block truncate text-sm text-muted-foreground">{it.sub}</span>
                </span>
              </SmartLink>
            </li>
          ))}
        </ul>
        {group.all && (
          <Link to={group.all.to} onClick={onNavigate} className="mt-3 inline-flex items-center gap-1.5 px-3 text-sm font-medium underline-offset-4 hover:underline">
            {group.all.label} <ArrowRight className="size-4" />
          </Link>
        )}
      </div>

      {group.cards ? (
        <div className="grid grid-cols-2 gap-4 lg:col-span-7 lg:col-start-6">
          {cards.map((c) => <FeatureCard key={c.label} card={c} />)}
        </div>
      ) : (
        <>
          <div className="lg:col-span-4 lg:col-start-6">
            {/* keyed so the image crossfades when the hovered item changes */}
            <div key={item.label} className="animate-in fade-in-0 duration-300 motion-reduce:animate-none">
              <FeatureCard card={cards[0]} />
            </div>
          </div>
          <p key={item.label + '-b'} className="animate-in fade-in-0 self-center text-[15px] leading-relaxed text-muted-foreground duration-300 motion-reduce:animate-none lg:col-span-3">
            {item.blurb}
          </p>
        </>
      )}
    </div>
  );
}

/* ---------- header ---------- */
export function Header({ onSearch }: { onSearch: () => void }) {
  const { count, setOpen: setBag } = useCart();
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState<string>(GROUPS[0].key); // keeps content during the close animation
  const [menu, setMenu] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const barRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const cat = new URLSearchParams(location.search).get('category');
  const here = location.pathname === '/about' || location.pathname === '/contact' ? 'store'
    : location.pathname !== '/shop' ? null
    : cat === 'Watches' ? 'watches'
    : cat && cat !== 'Watches' ? 'accessories'
    : 'shop';

  useEffect(() => { setOpen(null); setMenu(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const key = open;
      setOpen(null);
      barRef.current?.querySelector<HTMLElement>(`[data-menu="${key}"]`)?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const show = (key: string) => { window.clearTimeout(closeTimer.current); setShown(key); setOpen(key); };
  const scheduleClose = () => { window.clearTimeout(closeTimer.current); closeTimer.current = window.setTimeout(() => setOpen(null), 160); };
  const group = GROUPS.find((g) => g.key === shown)!;

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3 sm:pt-3">
      {/* dim + blur the page behind an open menu */}
      <div
        aria-hidden
        onClick={() => setOpen(null)}
        className={cn('fixed inset-0 bg-[oklch(19%_0.006_250/0.14)] backdrop-blur-[4px] transition-opacity duration-300 motion-reduce:transition-none', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
      />

      <div
        ref={barRef}
        onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        onMouseLeave={scheduleClose}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(null); }}
        className="relative overflow-hidden rounded-[28px] bg-card/95 shadow-[0_0_0_1px_var(--border),0_24px_60px_-36px_oklch(19%_0.006_250/0.35)] backdrop-blur-md"
      >
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 px-3 sm:px-4 lg:px-6">
          <div className="flex items-center gap-2">
            <button type="button" className={cn(pill.icon, 'size-10 lg:hidden')} onClick={() => setMenu(true)} aria-label="Open menu">
              <Menu className="size-[18px]" strokeWidth={1.6} />
            </button>
            <Logo className="hidden lg:flex" />
          </div>

          <Logo className="lg:hidden" />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            <Link to="/shop" onMouseEnter={() => setOpen(null)} onFocus={() => setOpen(null)} aria-current={here === 'shop' ? 'page' : undefined}
              className={cn('rounded-full px-4 py-2 text-[15px] transition-colors', here === 'shop' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              Shop
            </Link>
            {GROUPS.map((g) => (
              // Hover or keyboard focus opens the menu; a click goes straight to the section.
              <Link
                key={g.key}
                to={g.to}
                data-menu={g.key}
                aria-expanded={open === g.key}
                aria-controls="mega-panel"
                aria-current={here === g.key ? 'page' : undefined}
                onMouseEnter={() => show(g.key)}
                onFocus={() => show(g.key)}
                onClick={() => setOpen(null)}
                className={cn('relative rounded-full px-4 py-2 text-[15px] transition-colors', open === g.key || here === g.key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {g.label}
                {here === g.key && <span aria-hidden className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-accent" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={onSearch} className={cn(pill.icon, 'size-10')} aria-label="Search products">
              <Search className="size-[18px]" strokeWidth={1.6} />
            </button>
            <button type="button" onClick={() => setBag(true)} className={cn(pill.icon, 'relative size-10')} aria-label={`Open bag, ${count} items`}>
              <ShoppingBag className="size-[18px]" strokeWidth={1.6} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-foreground tabular-nums">{count}</span>
              )}
            </button>
            <Link to="/contact" className={cn(pill.solid, 'ml-1 hidden h-11 px-5 lg:inline-flex')}>
              Visit store <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* mega panel: expands the same white surface downwards */}
        <div
          id="mega-panel"
          className={cn('hidden lg:grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
          inert={!open}
        >
          <div className="overflow-hidden">
            <div className="border-t border-border">
              <div key={shown} className="animate-in fade-in-0 slide-in-from-top-1 duration-300 motion-reduce:animate-none">
                <MegaPanel group={group} onNavigate={() => setOpen(null)} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* mobile menu */}
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-[88vw] max-w-sm gap-0 bg-background p-0" showCloseButton={false}>
          <div className="flex items-center justify-between p-5">
            <SheetTitle asChild><div><Logo /></div></SheetTitle>
            <button type="button" className={cn(pill.icon, 'size-10')} onClick={() => setMenu(false)} aria-label="Close menu"><X className="size-4" /></button>
          </div>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5" data-lenis-prevent>
            <Link to="/shop" className="display block border-b border-border py-4 text-lg">Shop all</Link>
            {GROUPS.map((g) => (
              <details key={g.key} className="group border-b border-border">
                <summary className="display flex cursor-pointer list-none items-center justify-between py-4 text-lg [&::-webkit-details-marker]:hidden">
                  {g.label}
                  <Plus className="size-4 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <ul className="flex flex-col gap-1 pb-4">
                  <li>
                    <Link to={g.to} onClick={() => setMenu(false)} className="flex items-center justify-between rounded-[16px] p-2 text-sm font-medium hover:bg-panel">
                      {g.key === 'store' ? 'About DZONE' : g.key === 'brands' ? 'All watches' : `All ${g.label.toLowerCase()}`}
                      <ArrowRight className="size-4" />
                    </Link>
                  </li>
                  {g.items.map((it) => (
                    <li key={it.label}>
                      <SmartLink to={it.to} external={it.external} onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-[16px] p-2 hover:bg-panel">
                        <IconTile item={it} />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">{it.label}</span>
                          <span className="block truncate text-xs text-muted-foreground">{it.sub}</span>
                        </span>
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </nav>
          <div className="border-t border-border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <Link to="/contact" onClick={() => setMenu(false)} className={cn(pill.solid, 'w-full')}>Visit store <ArrowRight className="size-4" /></Link>
            <p className="mt-3 text-center text-xs text-muted-foreground">{STORE.hours}</p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
