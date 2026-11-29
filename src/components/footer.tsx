import { Link } from 'react-router';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { brands, CATEGORIES, STORE, waLink } from '@/lib/catalog';
import { Container } from './kit';
import { Logo } from './nav';

type FLink = { label: string; to: string; external?: boolean };

const COLUMNS: { title: string; links: FLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/shop' },
      { label: 'Diamond watches', to: '/shop?category=Watches&style=Diamond%20Watches' },
      { label: 'Premium watches', to: '/shop?category=Watches&style=Premium%20Watches' },
      { label: 'Ladies watches', to: '/shop?category=Watches&style=Ladies%20Watches' },
      ...CATEGORIES.filter((c) => c !== 'Watches').map((c) => ({ label: c, to: `/shop?category=${c}` })),
    ],
  },
  {
    title: 'Brands',
    links: brands.slice(0, 6).map((b) => ({ label: b.name, to: `/shop?category=Watches&brand=${encodeURIComponent(b.name)}` })),
  },
  {
    title: 'Store',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Visit the store', to: '/contact' },
      { label: 'Get directions', to: STORE.maps, external: true },
      { label: 'Your bag', to: '/cart' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: STORE.phone, to: STORE.tel },
      { label: 'WhatsApp', to: waLink('Hello DZONE COLLECTION, I have an enquiry regarding your collection.'), external: true },
      { label: 'Email us', to: `mailto:${STORE.email}` },
      { label: 'Instagram', to: STORE.instagram, external: true },
    ],
  },
];

const SOCIAL = [
  { label: 'Instagram', href: STORE.instagram, icon: Instagram },
  { label: 'WhatsApp', href: waLink('Hello DZONE COLLECTION, I have an enquiry regarding your collection.'), icon: MessageCircle },
  { label: 'Call the store', href: STORE.tel, icon: Phone },
  { label: 'Email', href: `mailto:${STORE.email}`, icon: Mail },
  { label: 'Directions', href: STORE.maps, icon: MapPin },
];

const linkCls = 'text-[17px] text-muted-foreground transition-colors duration-200 hover:text-foreground';

export function Footer() {
  return (
    <footer className="mt-10 overflow-hidden border-t border-border">
      <Container className="grid gap-14 pt-16 pb-14 lg:grid-cols-12 lg:gap-10 lg:pt-20">
        {/* left: identity, socials, legal card */}
        <div className="flex flex-col gap-10 lg:col-span-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-muted-foreground">
              Watches and accessories, chosen piece by piece in Surat since 2016.
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Find us at</p>
            <ul className="mt-3 flex gap-4">
              {SOCIAL.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={label}
                    className="press grid size-6 place-items-center text-foreground/75 transition-colors hover:text-foreground">
                    <Icon className="size-[22px]" strokeWidth={1.6} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="max-w-xs rounded-[14px] border border-border p-4 text-sm leading-relaxed text-muted-foreground">
            <p>© {new Date().getFullYear()} DZONE Collection. All rights reserved.</p>
            <address className="mt-4 not-italic">
              {STORE.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
            </address>
            <p className="mt-4">{STORE.hours}</p>
          </div>
        </div>

        {/* right: link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-4 lg:col-span-8">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-xs font-medium tracking-[0.12em] text-muted-foreground/80 uppercase">{col.title}</h2>
              <ul className="mt-5 space-y-3.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external || l.to.startsWith('tel:') || l.to.startsWith('mailto:')
                      ? <a href={l.to} target={l.external ? '_blank' : undefined} rel="noreferrer" className={linkCls}>{l.label}</a>
                      : <Link to={l.to} className={linkCls}>{l.label}</Link>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>

      {/* Photo-filled wordmark: the four campaign images show through the letters, cropped at the bottom edge. */}
      <Container>
        <div aria-hidden className="wordmark-wrap h-[calc(var(--wm)*0.74)] overflow-hidden [--wm:18.4vw] 2xl:[--wm:270px]">
          <p
            className="wordmark display -mt-[0.17em] text-center leading-none text-transparent select-none [font-size:var(--wm)]"
            style={{
              backgroundImage: "url(/brand/heroImage1-tall.webp), url(/brand/heroImage3-crop.webp), url(/brand/heroImage2-crop.webp), url(/brand/heroImage4-crop.webp)",
            }}
          >
            DZONE
          </p>
        </div>
      </Container>
    </footer>
  );
}
