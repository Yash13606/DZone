import { useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Check, MessageCircle, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { inr, productUrl, STORE, getProduct } from '@/lib/catalog';
import { useCart } from '@/lib/cart';
import { createOrder, loadOrders, orderWhatsApp, saveOrder, validateCustomer, type Customer, type OrderRequest } from '@/lib/orders';
import { Container, Panel, pill, ProductImage } from '@/components/kit';
import { CartLines } from '@/components/layout';

function EmptyBag() {
  return (
    <Panel className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
      <ShoppingBag className="size-8 text-muted-foreground" strokeWidth={1.3} />
      <h1 className="display text-xl">Your bag is empty</h1>
      <p className="text-sm text-muted-foreground">Pieces you add will stay here, even if you close the page.</p>
      <Link to="/shop" className={pill.solid}>Browse the collection</Link>
    </Panel>
  );
}

function Summary({ children }: { children?: React.ReactNode }) {
  const { lines, subtotal, count } = useCart();
  return (
    <aside className="rounded-[28px] bg-panel p-6 lg:sticky lg:top-[92px]" aria-label="Order summary">
      <h2 className="display text-base">Summary</h2>
      <ul className="mt-5 space-y-3">
        {lines.map((l) => (
          <li key={l.product.id} className="flex items-center gap-3 text-sm">
            <ProductImage src={l.product.images[0]} alt="" className="size-12 shrink-0 rounded-xl" />
            <span className="min-w-0 flex-1 truncate">{l.qty} x {l.product.name}</span>
            <span className="tabular-nums">{inr(l.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd className="tabular-nums">{count}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>Confirmed by the store</dd></div>
        <div className="flex justify-between pt-2 text-base font-medium"><dt>Subtotal</dt><dd className="tabular-nums">{inr(subtotal)}</dd></div>
      </dl>
      {children}
    </aside>
  );
}

export function CartPage() {
  const { lines } = useCart();
  return (
    <Container className="py-10 md:py-14">
      {lines.length === 0 ? <EmptyBag /> : (
        <>
          <h1 className="display text-[clamp(1.6rem,3vw,2.6rem)]">Your bag</h1>
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8"><CartLines /></div>
            <div className="lg:col-span-4">
              <Summary>
                <Link to="/checkout" className={cn(pill.solid, 'mt-6 h-12 w-full')}>Checkout</Link>
                <Link to="/shop" className="mt-3 block text-center text-sm underline-offset-4 hover:underline">Continue shopping</Link>
              </Summary>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}

const EMPTY: Customer = { name: '', phone: '', email: '', address: '', city: 'Surat', state: 'Gujarat', pincode: '', fulfilment: 'delivery', note: '' };
const DRAFT_KEY = 'dzone.checkout.v1';

function Field({ id, label, error, optional, className, ...props }: { id: keyof Customer; label: string; error?: string; optional?: boolean; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      <input id={id} name={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
        className={cn('h-12 rounded-[14px] border bg-card px-4 text-[15px] outline-none transition-colors focus:border-foreground', error ? 'border-destructive' : 'border-input')}
        {...props} />
      {error && <p id={`${id}-err`} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function CheckoutPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const [c, setC] = useState<Customer>(() => {
    try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}') }; } catch { return EMPTY; }
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const submitting = useRef(false);

  if (cart.lines.length === 0) return <Container className="py-14"><EmptyBag /></Container>;

  const update = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...c, [k]: e.target.value };
    setC(next);
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting.current) return; // guard against double submit
    const errs = validateCustomer(c);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    submitting.current = true;
    const order = createOrder(cart.lines.map((l) => ({ id: l.product.id, qty: l.qty })), c);
    saveOrder(order);
    cart.clear();
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    navigate(`/order/${order.ref}`, { state: order, replace: true });
  };

  const delivery = c.fulfilment === 'delivery';

  return (
    <Container className="py-10 md:py-14">
      <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back to bag</Link>
      <h1 className="display mt-4 text-[clamp(1.6rem,3vw,2.6rem)]">Checkout</h1>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-10 lg:col-span-7">
          <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="display mb-5 text-base">Contact</legend>
            <Field id="name" label="Full name" autoComplete="name" value={c.name} onChange={update('name')} error={errors.name} className="sm:col-span-2" />
            <Field id="phone" label="Mobile (WhatsApp)" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={c.phone} onChange={update('phone')} error={errors.phone} />
            <Field id="email" label="Email" optional type="email" autoComplete="email" value={c.email} onChange={update('email')} error={errors.email} />
          </fieldset>

          <fieldset>
            <legend className="display mb-5 text-base">How would you like it?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {([['delivery', 'Delivery', 'Store confirms charges for your city'], ['pickup', 'Collect from store', 'Royal Arcade, Sarthana Jakat Naka']] as const).map(([v, t, d]) => (
                <label key={v} className={cn('flex cursor-pointer gap-3 rounded-[20px] border-2 bg-card p-4 transition-colors', c.fulfilment === v ? 'border-foreground' : 'border-transparent hover:border-border')}>
                  <input type="radio" name="fulfilment" value={v} checked={c.fulfilment === v} onChange={() => setC({ ...c, fulfilment: v })} className="mt-1 accent-[oklch(19%_0.006_250)]" />
                  <span><span className="block text-sm font-medium">{t}</span><span className="block text-xs text-muted-foreground">{d}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          {delivery && (
            <fieldset className="grid gap-5 sm:grid-cols-6">
              <legend className="display mb-5 text-base">Delivery address</legend>
              <Field id="address" label="House, street and area" autoComplete="street-address" value={c.address} onChange={update('address')} error={errors.address} className="sm:col-span-6" />
              <Field id="city" label="City" autoComplete="address-level2" value={c.city} onChange={update('city')} error={errors.city} className="sm:col-span-2" />
              <Field id="state" label="State" autoComplete="address-level1" value={c.state} onChange={update('state')} error={errors.state} className="sm:col-span-2" />
              <Field id="pincode" label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={c.pincode} onChange={update('pincode')} error={errors.pincode} className="sm:col-span-2" />
            </fieldset>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="note" className="text-sm font-medium">Note for the store <span className="font-normal text-muted-foreground">(optional)</span></label>
            <textarea id="note" rows={3} value={c.note} onChange={update('note')} placeholder="Strap size, gift wrap, preferred time to call"
              className="rounded-[14px] border border-input bg-card px-4 py-3 text-[15px] outline-none focus:border-foreground" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <Summary>
            <div className="mt-6 rounded-[20px] bg-card p-4 text-sm leading-relaxed text-muted-foreground">
              Placing the request sends nothing to a payment provider. You then confirm it with {STORE.name} on WhatsApp, where payment and delivery are agreed.
            </div>
            <button type="submit" className={cn(pill.solid, 'mt-4 h-12 w-full')}>Place order request</button>
          </Summary>
        </div>
      </form>
    </Container>
  );
}

export function OrderPage() {
  const { ref } = useParams();
  const { state } = useLocation();
  const order: OrderRequest | undefined = (state as OrderRequest | null)?.ref === ref ? (state as OrderRequest) : loadOrders().find((o) => o.ref === ref);

  if (!order) {
    return (
      <Container className="py-14">
        <Panel className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
          <h1 className="display text-xl">Order request not found</h1>
          <p className="text-sm text-muted-foreground">Requests are saved on the device they were placed from. For help, message the store with your reference.</p>
          <Link to="/shop" className={pill.solid}>Back to shop</Link>
        </Panel>
      </Container>
    );
  }

  const c = order.customer;
  return (
    <Container className="py-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <Panel className="flex flex-col items-center gap-5 px-6 py-12 text-center md:py-16">
          <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-6" /></span>
          <h1 className="display text-[clamp(1.4rem,3vw,2.2rem)]">Request ready to send</h1>
          <p className="max-w-md text-muted-foreground">
            Reference <span className="font-medium text-foreground tabular-nums">{order.ref}</span>. Your order is not confirmed until you send it and the store replies on WhatsApp.
          </p>
          <a href={orderWhatsApp(order)} target="_blank" rel="noreferrer" className={cn(pill.solid, 'h-12 px-8')}>
            <MessageCircle className="size-4" /> Confirm on WhatsApp
          </a>
          <p className="text-xs text-muted-foreground">Opens WhatsApp with your order details filled in for {STORE.phone}.</p>
        </Panel>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-[28px] bg-card p-6 shadow-[0_0_0_1px_var(--border)]">
            <h2 className="display text-sm">Items</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {order.lines.map((l) => {
                const p = getProduct(l.id);
                return (
                  <li key={l.id} className="flex items-center gap-3">
                    {p && <ProductImage src={p.images[0]} alt="" className="size-12 shrink-0 rounded-xl" />}
                    {p ? <Link to={productUrl(p)} className="min-w-0 flex-1 truncate hover:underline">{l.qty} x {l.name}</Link> : <span className="flex-1">{l.qty} x {l.name}</span>}
                    <span className="tabular-nums">{inr(l.price * l.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex justify-between border-t border-border pt-4 font-medium"><span>Subtotal</span><span className="tabular-nums">{inr(order.subtotal)}</span></p>
          </section>
          <section className="rounded-[28px] bg-card p-6 text-sm shadow-[0_0_0_1px_var(--border)]">
            <h2 className="display text-sm">Details</h2>
            <dl className="mt-4 space-y-3">
              <div><dt className="text-muted-foreground">Name</dt><dd>{c.name}</dd></div>
              <div><dt className="text-muted-foreground">Mobile</dt><dd>{c.phone}</dd></div>
              {c.email && <div><dt className="text-muted-foreground">Email</dt><dd>{c.email}</dd></div>}
              <div><dt className="text-muted-foreground">{c.fulfilment === 'pickup' ? 'Collection' : 'Deliver to'}</dt>
                <dd>{c.fulfilment === 'pickup' ? 'Royal Arcade store, Surat' : `${c.address}, ${c.city}, ${c.state} ${c.pincode}`}</dd></div>
            </dl>
          </section>
        </div>
        <div className="mt-8 text-center"><Link to="/shop" className="text-sm underline underline-offset-4">Continue shopping</Link></div>
      </div>
    </Container>
  );
}
