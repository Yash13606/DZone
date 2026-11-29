import raw from '@/data/products.json';

export type Product = (typeof raw)[number] & { brand: string | null; lines: string[] };

// Watch brand = the maker part of the listing title. Other categories have no brand in the source data.
const MULTI_WORD = ['Aw Hong Kong', 'Ae Hong Kong', 'Time Square'];
function brandOf(name: string, category: string) {
  if (category !== 'Watches') return null;
  const multi = MULTI_WORD.find((b) => name.startsWith(b));
  if (multi) return multi.replace(/^Aw /, 'AW ').replace(/^Ae /, 'AE ');
  return name.split(' ')[0];
}

export const products: Product[] = raw.map((p) => ({
  ...p,
  brand: brandOf(p.name, p.category),
  lines: p.description.split('\n').map((l) => l.trim()).filter(Boolean),
}));

const byId = new Map(products.map((p) => [p.id, p]));
export const getProduct = (id: string | undefined) => (id ? byId.get(id) : undefined);

export const CATEGORIES = ['Watches', 'Jewellery', 'Belts', 'Perfumes'] as const;
export const subcategoriesOf = (category?: string) =>
  [...new Set(products.filter((p) => !category || p.category === category).map((p) => p.subcategory))];

export const brands = Object.entries(
  products.reduce<Record<string, number>>((acc, p) => {
    if (p.brand) acc[p.brand] = (acc[p.brand] ?? 0) + 1;
    return acc;
  }, {}),
).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));

// IDs are creation timestamps from the original store, so a higher ID means a more recent listing.
export const newest = [...products].sort((a, b) => b.id.localeCompare(a.id));

export function related(p: Product, n = 4) {
  return products.filter((x) => x.id !== p.id && x.subcategory === p.subcategory).slice(0, n);
}

const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const inr = (n: number) => inrFmt.format(n);

export const STORE = {
  name: 'DZONE Collection',
  phone: '+91 96241 65548',
  tel: 'tel:+919624165548',
  whatsapp: '919624165548',
  email: 'dzone6226@gmail.com',
  instagram: 'https://instagram.com/DZONE_COLLECTION',
  instagramHandle: '@DZONE_COLLECTION',
  addressLines: ['Royal Arcade, G-23, Marutidham Society', 'Sarthana Jakat Naka, Nana Varachha', 'Surat, Gujarat 395013'],
  hours: 'Open daily, 10:00 AM to 9:30 PM',
  maps: 'https://www.google.com/maps/search/?api=1&query=Dzone%20Collection%2C%20Royal%20Arcade%2C%20G-23%2C%20Marutidham%20Society%2C%20Sarthana%20Jakat%20Naka%2C%20Mani%20Nagar%20Society%2C%20Nana%20Varachha%2C%20Surat%2C%20Gujarat%20395013',
};

export const waLink = (text: string) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
export const productUrl = (p: Product) => `/product/${p.id}`;
