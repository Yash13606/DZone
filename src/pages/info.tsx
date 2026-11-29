import { Link } from 'react-router';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { products, STORE, waLink } from '@/lib/catalog';
import { Container, Panel, pill } from '@/components/kit';

export function AboutPage() {
  const counts = ['Watches', 'Jewellery', 'Belts', 'Perfumes'].map((c) => [c, products.filter((p) => p.category === c).length] as const);
  return (
    <>
      <Panel className="mx-2 overflow-hidden sm:mx-3">
        <Container className="grid gap-10 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-6">
            <h1 className="display text-[clamp(1.9rem,4.4vw,3.6rem)]">Since 2016, in Royal Arcade</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              DZONE Collection was born out of a passion for luxury fashion accessories. Every piece in our store is selected after strict quality checks for durability and finish.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link to="/shop" className={pill.solid}>Shop the collection</Link>
              <Link to="/contact" className={pill.outline}>Visit store</Link>
            </div>
          </div>
          <div className="md:col-span-6">
            <img src="/brand/heroImage1-crop.webp" alt="Chronograph watch on black leather" className="aspect-[4/3] w-full rounded-[24px] object-cover" />
          </div>
        </Container>
      </Panel>

      <Container className="py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-12">
          <h2 data-reveal className="display text-2xl md:col-span-4">What we sell</h2>
          <div data-reveal className="grid grid-cols-2 gap-3 md:col-span-8 md:grid-cols-4">
            {counts.map(([c, n]) => (
              <Link key={c} to={`/shop?category=${c}`} className="group rounded-[20px] bg-panel p-5 transition-colors hover:bg-border">
                <p className="display text-3xl tabular-nums">{n}</p>
                <p className="mt-6 text-sm">{c}</p>
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-20 grid gap-12 md:grid-cols-12">
          <h2 data-reveal className="display text-2xl md:col-span-4">How we work</h2>
          <div data-reveal className="space-y-6 text-lg leading-relaxed md:col-span-8">
            <p>Every watch, belt, chain and fragrance listed here is on the shelf at our Surat store, photographed in hand so you see the real piece rather than a catalogue render.</p>
            <p className="text-muted-foreground">Order online or on WhatsApp, or come in and try it on. The team confirms availability and delivery with you personally before anything is paid.</p>
          </div>
        </div>
      </Container>
    </>
  );
}

export function ContactPage() {
  const rows = [
    { icon: Phone, label: 'Call', value: STORE.phone, href: STORE.tel },
    { icon: MessageCircle, label: 'WhatsApp', value: STORE.phone, href: waLink('Hello DZONE COLLECTION, I would like to get in touch.') },
    { icon: Mail, label: 'Email', value: STORE.email, href: `mailto:${STORE.email}` },
    { icon: Instagram, label: 'Instagram', value: STORE.instagramHandle, href: STORE.instagram },
  ];
  return (
    <Container className="py-10 md:py-14">
      <h1 className="display text-[clamp(1.8rem,4vw,3.2rem)]">Visit the store</h1>
      <div className="mt-10 grid gap-4 lg:grid-cols-12">
        <Panel className="flex flex-col justify-between gap-10 p-8 md:p-10 lg:col-span-7">
          <div className="flex gap-4">
            <MapPin className="mt-1 size-5 shrink-0" />
            <address className="text-xl leading-relaxed not-italic">
              <span className="block font-medium">{STORE.name}</span>
              {STORE.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
            </address>
          </div>
          <div className="flex gap-4">
            <Clock className="mt-0.5 size-5 shrink-0" />
            <p className="text-lg">{STORE.hours}</p>
          </div>
          <a href={STORE.maps} target="_blank" rel="noreferrer" className={cn(pill.solid, 'self-start')}>Get directions</a>
        </Panel>
        <ul className="grid gap-3 lg:col-span-5">
          {rows.map(({ icon: Icon, label, value, href }) => (
            <li key={label}>
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                className="group flex items-center gap-4 rounded-[20px] bg-card p-5 shadow-[0_0_0_1px_var(--border)] transition-shadow hover:shadow-[0_0_0_1px_var(--foreground)]">
                <span className={cn(pill.icon, 'size-11 border-transparent bg-panel group-hover:bg-accent')}><Icon className="size-4" /></span>
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <span className="block truncate font-medium">{value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}

export function NotFound({ title = 'Page not found' }: { title?: string }) {
  return (
    <Container className="py-14">
      <Panel className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
        <p className="display text-5xl text-foreground/15">404</p>
        <h1 className="display text-xl">{title}</h1>
        <p className="text-sm text-muted-foreground">The link may be old. Everything currently listed is in the shop.</p>
        <div className="flex gap-2">
          <Link to="/shop" className={pill.solid}>Go to shop</Link>
          <Link to="/" className={pill.outline}>Home</Link>
        </div>
      </Panel>
    </Container>
  );
}
