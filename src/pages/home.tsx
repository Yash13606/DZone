import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, ShoppingBag, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { gsap, useGSAP } from '@/lib/motion';
import { brands, getProduct, inr, newest, products, productUrl, STORE, waLink } from '@/lib/catalog';
import { TestimonialCard, type Testimonial } from '@/components/ui/testimonial';
import { useCart } from '@/lib/cart';
import { ArrowLink, Container, Panel, pill, ProductCard, ProductImage } from '@/components/kit';

const watches = products.filter((p) => p.category === 'Watches');

/* ---------------- Hero ---------------- */
const JUST_ADDED = newest.filter((p, i, all) => p.category === 'Watches' && all.findIndex((x) => x.name === p.name && x.price === p.price) === i).slice(0, 4);

/** Live store status from Surat time (open daily 10:00 to 21:30). */
function storeStatus() {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':').map(Number);
  const mins = h * 60 + m;
  return mins >= 600 && mins < 1290 ? { open: true, text: 'Open now, until 9:30 PM' } : { open: false, text: 'Closed now, opens 10:00 AM' };
}
function useStoreStatus() {
  const [status, setStatus] = useState(storeStatus);
  useEffect(() => { const id = window.setInterval(() => setStatus(storeStatus()), 60_000); return () => window.clearInterval(id); }, []);
  return status;
}

function SplitLine({ text, line }: { text: string; line: 'a' | 'b' }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]" aria-hidden>
      <span data-line={line} className="block">
        {[...text].map((c, i) => (
          <span key={i} data-char className="inline-block will-change-transform">{c === ' ' ? ' ' : c}</span>
        ))}
      </span>
    </span>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const status = useStoreStatus();
  const piece = JUST_ADDED[idx];

  useGSAP(() => {
    if (!document.documentElement.classList.contains('motion-ok')) return;

    // Intro: letters rise, frame opens, side columns settle.
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('[data-char]', { yPercent: 115, rotationX: -70, opacity: 0, duration: 1.3, stagger: 0.035, transformOrigin: '50% 100%' })
      .from('[data-h-media]', { clipPath: 'inset(22% 26% 22% 26% round 28px)', duration: 1.6 }, 0.15)
      .from('[data-h-img]', { scale: 1.3, duration: 2 }, 0.15)
      .from('[data-h-side]', { opacity: 0, y: 28, duration: 1.1, stagger: 0.12 }, 0.7);

    // Scroll: headline lines part, photo drifts inside its frame.
    const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('[data-line="a"]', { xPercent: -6, ease: 'none', scrollTrigger: st });
    gsap.to('[data-line="b"]', { xPercent: 6, ease: 'none', scrollTrigger: st });
    gsap.to('[data-h-img]', { yPercent: 10, ease: 'none', scrollTrigger: st });

    // Pointer: photo and card follow the cursor a little, in opposite directions.
    const imgX = gsap.quickTo('[data-h-img-wrap]', 'x', { duration: 1, ease: 'power3' });
    const imgY = gsap.quickTo('[data-h-img-wrap]', 'y', { duration: 1, ease: 'power3' });
    const cardX = gsap.quickTo('[data-h-card]', 'x', { duration: 1.2, ease: 'power3' });
    const cardY = gsap.quickTo('[data-h-card]', 'y', { duration: 1.2, ease: 'power3' });
    const el = ref.current!;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      imgX(dx * -18); imgY(dy * -12); cardX(dx * 14); cardY(dy * 10);
    };
    const leave = () => { imgX(0); imgY(0); cardX(0); cardY(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, { scope: ref });

  return (
    <Panel ref={ref} className="relative mx-2 overflow-hidden sm:mx-3" aria-labelledby="hero-title">
      <Container className="flex flex-col pt-10 pb-8 md:min-h-[calc(100dvh-80px)] md:pt-14 lg:min-h-[min(calc(100dvh-80px),880px)]">
        <h1 id="hero-title" aria-label="The DZONE Collection" className="display text-center text-[clamp(1.9rem,6.6vw,5.9rem)] leading-[1.02] [perspective:800px]">
          <SplitLine text="The DZONE" line="a" />
          <SplitLine text="Collection" line="b" />
        </h1>

        <div className="mt-8 grid flex-1 items-end gap-6 md:mt-10 md:grid-cols-[1fr_minmax(0,1.5fr)_1fr] md:gap-8">
          {/* left column */}
          <div data-h-side className="order-2 flex flex-col gap-5 md:order-1 md:pb-2">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-medium" aria-live="polite">
              <span className={cn('relative size-2 rounded-full', status.open ? 'bg-[oklch(62%_0.17_150)]' : 'bg-muted-foreground')}>
                {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-[oklch(62%_0.17_150)] opacity-60 motion-reduce:animate-none" />}
              </span>
              {status.text}
            </p>
            <p className="max-w-[30ch] text-[15px] leading-relaxed text-muted-foreground">
              Watches, belts, jewellery and perfumes from our Royal Arcade store in Surat. Since 2016.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/shop?category=Watches" className={pill.solid}>
                Shop watches <ShoppingBag className="size-4" strokeWidth={1.6} />
              </Link>
              <Link to="/shop" className={cn(pill.soft, 'md:hidden')}>Everything</Link>
            </div>
          </div>

          {/* centre media */}
          <div className="order-1 md:order-2">
            <div data-h-media className="relative mx-auto aspect-[10/7] w-full overflow-hidden rounded-[24px] md:aspect-[5/4]">
              <div data-h-img-wrap className="absolute -inset-6">
                <img
                  data-h-img
                  src="/brand/heroImage1-crop.webp"
                  alt="Blue chronograph watch with rose-gold hands on black leather"
                  fetchPriority="high"
                  className="size-full object-cover object-[60%_45%] will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* right column: newest watches, cycling */}
          <div data-h-side className="order-3 hidden md:flex md:justify-end md:pb-2">
            <div data-h-card className="w-full max-w-[220px]">
              <Link to={productUrl(piece)} className="group block rounded-[20px] bg-card p-2.5 transition-shadow hover:shadow-[0_18px_40px_-24px_oklch(19%_0.006_250/0.35)]">
                <div className="relative aspect-square overflow-hidden rounded-[14px] bg-panel">
                  {JUST_ADDED.map((p, i) => (
                    <img key={p.id} src={p.images[0]} alt={i === idx ? p.name : ''} aria-hidden={i !== idx}
                      className={cn('absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]', i === idx ? 'scale-100 opacity-100' : 'scale-105 opacity-0')} />
                  ))}
                </div>
                <div className="flex items-end justify-between gap-2 px-1 pt-3 pb-0.5">
                  <div key={piece.id} className="min-w-0 animate-in fade-in-0 slide-in-from-bottom-1 duration-500 motion-reduce:animate-none">
                    <p className="text-xs text-muted-foreground">Just added</p>
                    <p className="truncate text-sm font-medium">{piece.name}</p>
                    <p className="text-sm tabular-nums">{inr(piece.price)}</p>
                  </div>
                  <span className={cn(pill.iconDark, 'size-8')} aria-hidden><ArrowUpRight className="size-4" /></span>
                </div>
                {/* Progress segments: the active one's animation end advances the card; hover pauses; reduced motion disables. */}
                <div className="mx-1 mt-2.5 mb-0.5 flex gap-1" aria-hidden>
                  {JUST_ADDED.map((p, i) => (
                    <span key={p.id} className="h-[2px] flex-1 overflow-hidden rounded-full bg-border">
                      {i === idx && (
                        <span
                          key={`${p.id}-${idx}`}
                          onAnimationEnd={() => setIdx((n) => (n + 1) % JUST_ADDED.length)}
                          className="hero-progress block h-full origin-left rounded-full bg-foreground group-hover:[animation-play-state:paused]"
                        />
                      )}
                      {i < idx && <span className="block h-full rounded-full bg-foreground/40" />}
                    </span>
                  ))}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Panel>
  );
}

/* ---------------- About: statement that inks in as you read ---------------- */
const STATEMENT_LEAD = 'Hand-picked watches for Surat since 2016.';
const STATEMENT_REST = 'Every piece in our store is selected after strict quality checks, so it looks as good on day one thousand as it does on day one.';

function About() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!document.documentElement.classList.contains('motion-ok')) return;
    gsap.fromTo('[data-word]', { opacity: 0.18 }, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  }, { scope: ref });

  const words = (s: string, muted?: boolean) =>
    s.split(' ').map((w, i) => (
      <span key={i} data-word className={cn('inline-block', muted && 'text-muted-foreground')}>{w}&nbsp;</span>
    ));

  return (
    <section ref={ref} className="py-24 md:py-32" aria-labelledby="about-title">
      <Container>
        <div className="grid gap-8 md:grid-cols-12">
          <h2 id="about-title" className="display text-2xl md:col-span-4 md:text-3xl">About us</h2>
          <p data-statement className="font-display text-[clamp(1.2rem,2.3vw,2rem)] leading-[1.4] tracking-[-0.01em] md:col-span-8">
            {words(STATEMENT_LEAD)}{words(STATEMENT_REST, true)}
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:mt-24 md:grid-cols-12 md:items-end">
          <div data-reveal className="overflow-hidden rounded-[28px] md:col-span-7">
            <img src="/brand/categoryImage_WATCHES.webp" alt="Diamond, leather belt, steel and women's watches displayed on a leather tray" loading="lazy" className="aspect-[16/9] w-full object-cover" />
          </div>
          <div data-reveal className="flex flex-col gap-8 md:col-span-5 md:pl-6">
            <p className="text-lg leading-relaxed">
              Four watch families under one roof: diamond-set, leather belt, steel and women's. Every piece in the catalogue can be tried on at the store.
            </p>
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6">
              <div><dt className="text-xs text-muted-foreground">Opened</dt><dd className="display mt-1 text-xl">2016</dd></div>
              <div><dt className="text-xs text-muted-foreground">Watches online</dt><dd className="display mt-1 text-xl">{watches.length}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Open</dt><dd className="display mt-1 text-xl">Daily</dd></div>
            </dl>
            <ArrowLink to="/about">Our story</ArrowLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Explore collections: tabs + snap carousel ---------------- */
const TABS = [
  { key: 'all', label: 'All watches', filter: () => true },
  { key: 'diamond', label: 'Diamond', filter: (s: string) => s === 'Diamond Watches' },
  { key: 'premium', label: 'Premium', filter: (s: string) => s === 'Premium Watches' },
  { key: 'ladies', label: 'Ladies', filter: (s: string) => s === 'Ladies Watches' },
];

function ScrollArrows({ track, label }: { track: React.RefObject<HTMLDivElement | null>; label: string }) {
  const by = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.9, behavior: 'smooth' });
  return (
    <div className="flex gap-2">
      <button type="button" onClick={() => by(-1)} className={pill.icon} aria-label={`Previous ${label}`}><ArrowLeft className="size-4" /></button>
      <button type="button" onClick={() => by(1)} className={pill.iconDark} aria-label={`Next ${label}`}><ArrowRight className="size-4" /></button>
    </div>
  );
}

function Collections() {
  const [tab, setTab] = useState(TABS[0].key);
  const track = useRef<HTMLDivElement>(null);
  const list = useMemo(() => {
    const t = TABS.find((x) => x.key === tab)!;
    return watches.filter((p) => t.filter(p.subcategory)).slice(0, 12);
  }, [tab]);
  const tabHref = tab === 'all' ? '/shop?category=Watches' : `/shop?category=Watches&style=${encodeURIComponent(TABS.find((x) => x.key === tab)!.label + ' Watches')}`;

  return (
    <Panel className="mx-2 py-16 sm:mx-3 md:py-20" aria-labelledby="collections-title">
      <Container>
        <div data-reveal className="flex flex-col items-center gap-6 text-center">
          <h2 id="collections-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">Explore collections</h2>
          <div role="tablist" aria-label="Watch collections" className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto rounded-full bg-card p-1.5">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => { setTab(t.key); track.current?.scrollTo({ left: 0 }); }}
                className={cn(pill.sm, tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div ref={track} role="tabpanel" aria-label={TABS.find((x) => x.key === tab)!.label} className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} className="w-[68vw] shrink-0 snap-start sm:w-[42vw] md:w-[30vw] lg:w-[calc((100%-36px)/4)]" />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <ArrowLink to={tabHref}>View all</ArrowLink>
          <ScrollArrows track={track} label="watches" />
        </div>
      </Container>
    </Panel>
  );
}

/* ---------------- Shop by brand: accordion + featured pieces ---------------- */
const BRAND_LIST = brands.slice(0, 5);

function Brands() {
  const [active, setActive] = useState(BRAND_LIST[0].name);
  const pieces = products.filter((p) => p.brand === active);

  return (
    <section className="py-24 md:py-32" aria-labelledby="brands-title">
      <Container>
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <h2 id="brands-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">Shop our brands</h2>
          <p className="mt-4 text-muted-foreground">From everyday steel to diamond-set dials, these are the names our customers ask for most.</p>
        </div>

        <div data-reveal className="mt-14 grid gap-4 lg:grid-cols-12">
          <ul className="flex flex-col gap-2 lg:col-span-8">
            {BRAND_LIST.map((b) => {
              const open = b.name === active;
              const img = products.find((p) => p.brand === b.name)!.images[0];
              return (
                <li key={b.name} className="rounded-[20px] bg-panel">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`brand-${b.name}`}
                    onClick={() => setActive(b.name)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="display text-base md:text-lg">{b.name}</span>
                    <span className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{b.count} pieces</span>
                      <span className={cn(pill.icon, 'size-9 transition-transform duration-500', open && 'rotate-45 border-foreground bg-primary text-primary-foreground')}>
                        <Plus className="size-4" />
                      </span>
                    </span>
                  </button>
                  <div
                    id={`brand-${b.name}`}
                    className={cn('grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)]', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-4 px-2.5 pb-2.5 sm:flex-row">
                        <ProductImage src={img} alt={`${b.name} watch`} className="aspect-[16/10] rounded-[14px] sm:w-3/5" />
                        <div className="flex flex-1 flex-col justify-between gap-4 p-2.5">
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {b.count} {b.name} pieces in stock, from {inr(Math.min(...products.filter((p) => p.brand === b.name).map((p) => p.price)))}.
                          </p>
                          <Link to={`/shop?category=Watches&brand=${encodeURIComponent(b.name)}`} className={cn(pill.solid, 'self-start')} tabIndex={open ? 0 : -1}>
                            Shop {b.name}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1">
            {pieces.slice(1, 3).map((p) => <ProductCard key={p.id} product={p} size="sm" className="bg-panel" />)}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Reviews ---------------- */
const img = (id: string) => getProduct(id)!.images[0];
const REVIEWS: Testimonial[] = [
  {
    name: 'Rajesh Patel', place: 'Sarthana Jakatnaka, Surat',
    quote: 'Best collection of automatic watches and leather belts in Surat! Purchased a skeleton watch and the quality is outstanding.',
    image: img('p-1791953144790'), imageAlt: 'Automatic watch on a leather strap',
    shop: { label: 'Premium watches', to: '/shop?category=Watches&style=Premium%20Watches' },
  },
  {
    name: 'Pooja Sharma', place: 'Adajan, Surat',
    quote: 'Loved the ladies rose gold mesh watch and long-lasting perfumes. Excellent customer service at Royal Arcade store!',
    image: img('p-1792488839181'), imageAlt: 'Ladies watch',
    shop: { label: 'Ladies watches', to: '/shop?category=Watches&style=Ladies%20Watches' },
  },
  {
    name: 'Vikram Desai', place: 'Varachha, Surat',
    quote: 'Heavy stainless steel kada and auto-lock leather belt quality is top class. Very quick WhatsApp response too.',
    image: img('p-1792138035077'), imageAlt: 'Stainless steel kada',
    shop: { label: 'Jewellery', to: '/shop?category=Jewellery' },
  },
];

function Reviews() {
  return (
    <section className="pb-24 md:pb-32" aria-labelledby="reviews-title">
      <Container>
        <div data-reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="reviews-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">What customers say</h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex gap-0.5" aria-hidden>{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-foreground" strokeWidth={0} />)}</span>
            7 reviews, all five stars
          </p>
        </div>
        <div data-reveal className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:items-start md:overflow-visible md:px-0 md:pb-0">
          {REVIEWS.map((t, i) => (
            <TestimonialCard key={t.name} t={t} className={cn('w-[82vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none', i === 1 && 'md:mt-14')} />
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Beyond the watch: category showcase ---------------- */
const ACCESSORIES = [
  { cat: 'Perfumes', img: '/brand/heroImage2-crop.webp', alt: 'Perfume bottle on black leather', copy: 'Everyday and evening fragrances' },
  { cat: 'Belts', img: '/brand/heroImage3-crop.webp', alt: 'Dark leather belt with brass buckle', copy: 'Auto lock and press lock leather' },
  { cat: 'Jewellery', img: '/brand/heroImage4-crop.webp', alt: 'Gold bracelet, kada and chain', copy: 'Chains, kada and bracelets' },
].map((a) => {
  const list = products.filter((p) => p.category === a.cat);
  const distinct = list.filter((p, i, all) => all.findIndex((x) => x.name === p.name && x.price === p.price) === i);
  return { ...a, count: list.length, from: Math.min(...list.map((p) => p.price)), picks: distinct.slice(0, 4) };
});

function Accessories() {
  const [active, setActive] = useState(0); // expanded row (click / keyboard)
  const [hover, setHover] = useState<number | null>(null); // previewed row (pointer only, never changes layout)
  const shown = hover ?? active;
  const a = ACCESSORIES[shown];

  return (
    <section className="pb-24 md:pb-32" aria-labelledby="acc-title">
      <Container>
        <div data-reveal className="max-w-2xl">
          <h2 id="acc-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">Beyond the watch</h2>
          <p className="mt-4 text-muted-foreground">Fragrance, leather and gold, picked to sit alongside the watch on your wrist.</p>
        </div>

        <div data-reveal className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Image frame: campaign art shown near its native size so it stays sharp; wipes between categories. */}
          <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
            <Link to={`/shop?category=${a.cat}`} className="group relative mx-auto block aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[28px] bg-primary lg:sticky lg:top-28" aria-label={`Shop ${a.cat}`}>
              {ACCESSORIES.map((x, i) => (
                <img
                  key={x.cat}
                  src={x.img}
                  alt={i === shown ? x.alt : ''}
                  aria-hidden={i !== shown}
                  loading="lazy"
                  className={cn(
                    'absolute inset-0 size-full object-cover transition-[clip-path,transform,opacity] duration-[1100ms] ease-[var(--ease-out-expo)] motion-reduce:transition-none',
                    i === shown ? 'z-10 scale-100 opacity-100 [clip-path:inset(0_0_0_0)]' : 'z-0 scale-110 opacity-60 [clip-path:inset(100%_0_0_0)]',
                  )}
                />
              ))}
              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[oklch(14%_0.006_250/0.75)] via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 p-6">
                <div key={a.cat} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-700 motion-reduce:animate-none">
                  <p className="text-xs text-primary-foreground/70">{a.count} pieces</p>
                  <p className="display mt-1 text-xl text-primary-foreground">{a.cat}</p>
                </div>
                <span className={cn(pill.icon, 'border-transparent bg-card text-foreground transition-colors group-hover:bg-accent')} aria-hidden><ArrowUpRight className="size-4" /></span>
              </div>
            </Link>
          </div>

          {/* Category rows */}
          <ul className="lg:order-1 lg:col-span-7" role="list" onMouseLeave={() => setHover(null)}>
            {ACCESSORIES.map((x, i) => {
              const open = i === active;
              const lit = open || i === hover;
              return (
                <li key={x.cat} className="border-b border-border first:border-t">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`acc-${x.cat}`}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onMouseEnter={() => setHover(i)}
                    className="group flex w-full items-center justify-between gap-6 py-7 text-left"
                  >
                    <span className="min-w-0">
                      <span className={cn('display block text-[clamp(1.6rem,3.6vw,3rem)] leading-none transition-[color,transform] duration-500 ease-[var(--ease-out-expo)]', lit ? 'text-foreground' : 'text-foreground/25', !open && 'group-hover:translate-x-2')}>
                        {x.cat}
                      </span>
                      <span className={cn('mt-3 block text-sm transition-colors duration-500', open ? 'text-muted-foreground' : 'text-muted-foreground/60')}>
                        {x.copy}, from {inr(x.from)}
                      </span>
                    </span>
                    <span className={cn(pill.icon, 'transition-[transform,background-color,color,border-color] duration-500', open ? 'rotate-45 border-foreground bg-primary text-primary-foreground' : '')} aria-hidden>
                      <Plus className="size-4" />
                    </span>
                  </button>

                  <div id={`acc-${x.cat}`} className={cn('grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                    <div className="overflow-hidden">
                      <div className="pb-8">
                        <ul className="grid grid-cols-4 gap-2 sm:gap-3">
                          {x.picks.map((p, k) => (
                            <li key={p.id} className="min-w-0">
                              <Link
                                to={productUrl(p)}
                                tabIndex={open ? 0 : -1}
                                style={{ transitionDelay: open ? `${120 + k * 60}ms` : '0ms' }}
                                className={cn('group/p block transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none', open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0')}
                              >
                                <ProductImage src={p.images[0]} alt={p.name} className="aspect-[4/5] rounded-[14px]" />
                                <span className="mt-2 block truncate text-xs font-medium sm:text-sm">{p.name}</span>
                                <span className="block text-xs text-muted-foreground tabular-nums">{inr(p.price)}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <Link to={`/shop?category=${x.cat}`} tabIndex={open ? 0 : -1} className={cn(pill.solid, 'mt-6')}>
                          Shop {x.cat.toLowerCase()} <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* ---------------- New arrivals: compact grid ---------------- */
function NewArrivals() {
  const { add } = useCart();
  // Many recent listings share a title; show six distinct pieces.
  const items = newest.filter((p, i, all) => p.category === 'Watches' && all.findIndex((x) => x.name === p.name && x.price === p.price) === i).slice(0, 6);
  return (
    <Panel className="mx-2 py-16 sm:mx-3 md:py-20" aria-labelledby="new-title">
      <Container>
        <div data-reveal className="flex items-end justify-between gap-6">
          <h2 id="new-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">New arrivals</h2>
          <Link to="/shop?sort=newest" className={cn(pill.solid, 'hidden sm:inline-flex')}>View all products</Link>
        </div>
        <ul data-reveal className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.id} className="group flex min-w-0 items-center gap-4 rounded-[20px] bg-card p-2.5">
              <Link to={productUrl(p)} className="shrink-0" tabIndex={-1} aria-hidden>
                <ProductImage src={p.images[0]} alt="" className="size-24 rounded-[14px]" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={productUrl(p)} className="block truncate text-sm font-medium hover:underline underline-offset-4">{p.name}</Link>
                <p className="text-xs text-muted-foreground">{p.subcategory}</p>
                <p className="mt-1.5 text-sm tabular-nums">{inr(p.price)}</p>
              </div>
              <button type="button" onClick={() => add(p.id)} className={cn(pill.icon, 'mr-1.5 size-9')} aria-label={`Add ${p.name} to bag`}>
                <Plus className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <Link to="/shop?sort=newest" className={cn(pill.solid, 'mt-8 w-full sm:hidden')}>View all products</Link>
      </Container>
    </Panel>
  );
}

/* ---------------- FAQ ---------------- */
const FAQ = [
  { q: 'How do I place an order?', a: 'Add pieces to your bag and check out. Your order request goes to the store on WhatsApp, and the team confirms availability, payment and delivery with you before anything is charged.' },
  { q: 'Can I see a watch before I buy it?', a: `Yes. Every piece online is at our store: ${STORE.addressLines.join(', ')}. ${STORE.hours}.` },
  { q: 'Do you deliver outside Surat?', a: 'Enter your address at checkout. The store confirms delivery options and any charges for your city on WhatsApp before you pay.' },
  { q: 'Can I collect my order from the store?', a: 'Yes. Choose store collection at checkout and the team will tell you when your piece is ready at Royal Arcade.' },
  { q: 'How do I reach DZONE?', a: `Call or WhatsApp ${STORE.phone}, email ${STORE.email}, or message ${STORE.instagramHandle} on Instagram.` },
];

function Faq() {
  return (
    <section className="py-24 md:py-32" aria-labelledby="faq-title">
      <Container className="grid gap-10 lg:grid-cols-12">
        <div data-reveal className="flex flex-col justify-between gap-10 lg:col-span-5">
          <h2 id="faq-title" className="display text-[clamp(1.6rem,3.4vw,2.8rem)]">Frequently asked questions</h2>
          <div className="rounded-[20px] bg-panel p-6">
            <p className="font-medium">Have another question?</p>
            <p className="mt-1 text-sm text-muted-foreground">The store usually replies on WhatsApp during opening hours.</p>
            <a href={waLink('Hello DZONE COLLECTION, I have a question.')} target="_blank" rel="noreferrer" className={cn(pill.solid, 'mt-5')}>Ask on WhatsApp</a>
          </div>
        </div>
        <div data-reveal className="flex flex-col gap-2 lg:col-span-7">
          {FAQ.map((f, i) => (
            <details key={f.q} className="group rounded-[20px] bg-panel open:bg-card open:shadow-[0_0_0_1px_var(--border)]" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className={cn(pill.icon, 'size-9 transition-transform duration-300 group-open:rotate-45')} aria-hidden><Plus className="size-4" /></span>
              </summary>
              <p className="px-6 pb-6 -mt-1 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Collections />
      <Brands />
      <Reviews />
      <Accessories />
      <NewArrivals />
      <Faq />
    </>
  );
}
