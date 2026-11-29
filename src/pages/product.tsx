import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronRight, Hash, MessageCircle, Store, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getProduct, inr, related, STORE, waLink } from '@/lib/catalog';
import { useCart } from '@/lib/cart';
import { Container, Panel, pill, ProductCard, QtyStepper } from '@/components/kit';
import { NotFound } from './info';

export default function ProductPage() {
  const { id } = useParams();
  const product = getProduct(id);
  const { add } = useCart();
  const navigate = useNavigate();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => { setImg(0); setQty(1); }, [id]);
  useEffect(() => {
    if (product) document.title = `${product.name} | ${inr(product.price)} | DZONE Collection`;
    return () => { document.title = 'DZONE Collection | Watches, belts, jewellery and perfumes in Surat'; };
  }, [product]);

  if (!product) return <NotFound title="This piece is no longer listed" />;
  const p = product;
  const enquiry = waLink(`Hello DZONE COLLECTION, I am interested in ${p.name} (${p.id}) listed at ${inr(p.price)}. Is it available?`);

  return (
    <>
      <Container className="pt-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/shop" className="hover:text-foreground">Shop</Link>
          <ChevronRight className="size-3.5" />
          <Link to={`/shop?category=${p.category}`} className="hover:text-foreground">{p.category}</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-foreground" aria-current="page">{p.name}</span>
        </nav>
      </Container>

      <Container className="grid gap-8 py-6 lg:grid-cols-12 lg:gap-12 lg:py-8">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="grid gap-3 md:grid-cols-[88px_1fr]">
            <div className="order-2 flex gap-2 md:order-1 md:flex-col" role="tablist" aria-label="Product photos">
              {p.images.map((src, i) => (
                <button key={src} type="button" role="tab" aria-selected={img === i} aria-label={`Photo ${i + 1}`} onClick={() => setImg(i)}
                  className={cn('press size-20 overflow-hidden rounded-[14px] border-2 md:size-[88px]', img === i ? 'border-foreground' : 'border-transparent opacity-70 hover:opacity-100')}>
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
            <Panel className="relative order-1 aspect-[4/5] overflow-hidden md:order-2">
              {p.images.map((src, i) => (
                <img key={src} src={src} alt={i === img ? `${p.name}, photo ${i + 1}` : ''} aria-hidden={i !== img}
                  loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'}
                  className={cn('absolute inset-0 size-full object-cover transition-opacity duration-500', i === img ? 'opacity-100' : 'opacity-0')} />
              ))}
            </Panel>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[92px]">
            <p className="text-sm text-muted-foreground">{p.brand ? `${p.brand} · ${p.subcategory}` : p.subcategory}</p>
            <h1 className="display mt-2 text-[clamp(1.5rem,2.6vw,2.2rem)]">{p.name}</h1>
            <p className="mt-4 text-2xl tabular-nums">{inr(p.price)}</p>
            <p className={cn('mt-2 text-sm', p.inStock ? 'text-foreground' : 'text-destructive')}>
              {p.inStock ? 'Listed as in stock. Availability is confirmed with your order.' : 'Sold out. Ask the store about similar pieces.'}
            </p>

            <ul className="mt-6 space-y-1.5 border-t border-border pt-6 text-[15px] leading-relaxed">
              {p.lines.map((l, i) => <li key={i} className="flex gap-3"><span className="mt-[11px] h-px w-3 shrink-0 bg-foreground/40" />{l}</li>)}
            </ul>

            {p.inStock && (
              <div className="mt-8 flex flex-col gap-3">
                <div className="flex gap-2">
                  <QtyStepper value={qty} onChange={setQty} label={p.name} />
                  <button type="button" onClick={() => add(p.id, qty)} className={cn(pill.outline, 'flex-1')}>Add to bag</button>
                </div>
                <button type="button" onClick={() => { add(p.id, qty); navigate('/checkout'); }} className={cn(pill.solid, 'h-12 w-full')}>Buy now</button>
              </div>
            )}
            <a href={enquiry} target="_blank" rel="noreferrer" className={cn(pill.soft, 'mt-3 w-full border border-border')}>
              <MessageCircle className="size-4" /> Ask about this piece on WhatsApp
            </a>

            <dl className="mt-8 grid gap-3 text-sm">
              <div className="flex gap-3 rounded-[20px] bg-panel p-4">
                <Store className="mt-0.5 size-4 shrink-0" />
                <div><dt className="font-medium">See it in store</dt><dd className="text-muted-foreground">{STORE.addressLines[0]}, Surat. {STORE.hours}.</dd></div>
              </div>
              <div className="flex gap-3 rounded-[20px] bg-panel p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                <div><dt className="font-medium">Nothing is charged online</dt><dd className="text-muted-foreground">The store confirms availability, payment and delivery with you on WhatsApp.</dd></div>
              </div>
              <div className="flex gap-3 rounded-[20px] bg-panel p-4">
                <Hash className="mt-0.5 size-4 shrink-0" />
                <div><dt className="font-medium">Product code</dt><dd className="text-muted-foreground tabular-nums">{p.id}</dd></div>
              </div>
            </dl>
          </div>
        </div>
      </Container>

      {related(p).length > 0 && (
        <Container className="py-16 md:py-24">
          <div className="flex items-end justify-between gap-4">
            <h2 data-reveal className="display text-[clamp(1.4rem,2.6vw,2.2rem)]">You may also like</h2>
            <Link to={`/shop?category=${p.category}&style=${encodeURIComponent(p.subcategory)}`} className="text-sm font-medium underline-offset-4 hover:underline">View all</Link>
          </div>
          <ul data-reveal className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related(p).map((r) => <li key={r.id} className="min-w-0"><ProductCard product={r} /></li>)}
          </ul>
        </Container>
      )}
    </>
  );
}
