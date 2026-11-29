import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products, getProduct } from '../src/lib/catalog';
import { addItem, priceCart, setItemQty, MAX_QTY } from '../src/lib/cart';
import { createOrder, orderMessage, validateCustomer, type Customer } from '../src/lib/orders';

const [a, b] = products;

test('catalogue keeps all 97 real products with stable ids', () => {
  assert.equal(products.length, 97);
  assert.equal(new Set(products.map((p) => p.id)).size, 97);
  assert.equal(getProduct('nope'), undefined);
});

test('cart prices come from the catalogue, not stored data', () => {
  let items = addItem([], a.id, 2);
  items = addItem(items, b.id);
  items = addItem(items, a.id); // merges
  const { subtotal, count, lines } = priceCart([...items, { id: 'tampered', qty: 5 }]);
  assert.equal(lines.length, 2, 'unknown ids are dropped');
  assert.equal(count, 4);
  assert.equal(subtotal, a.price * 3 + b.price);
});

test('quantities are clamped and zero removes the line', () => {
  let items = addItem([], a.id, 50);
  assert.equal(items[0].qty, MAX_QTY);
  items = setItemQty(items, a.id, 0);
  assert.deepEqual(items, []);
  assert.equal(priceCart([{ id: a.id, qty: -3 }]).count, 0);
  assert.equal(priceCart([{ id: a.id, qty: 2.7 }]).count, 2);
});

const good: Customer = { name: 'Asha Mehta', phone: '98250 12345', email: '', address: '12 Shanti Nagar, Varachha', city: 'Surat', state: 'Gujarat', pincode: '395006', fulfilment: 'delivery', note: '' };

test('checkout validation', () => {
  assert.deepEqual(validateCustomer(good), {});
  const bad = validateCustomer({ ...good, phone: '12345', pincode: '0123', email: 'x@' });
  assert.deepEqual(Object.keys(bad).sort(), ['email', 'phone', 'pincode']);
  assert.deepEqual(validateCustomer({ ...good, fulfilment: 'pickup', address: '', pincode: '' }), {}, 'pickup needs no address');
});

test('order request carries exact lines, subtotal and a WhatsApp message', () => {
  const o = createOrder([{ id: a.id, qty: 2 }], good, new Date('2026-11-29T10:00:00Z'));
  assert.match(o.ref, /^DZ-[0-9A-Z]{6}$/);
  assert.equal(o.subtotal, a.price * 2);
  const msg = orderMessage(o);
  assert.ok(msg.includes(o.ref) && msg.includes(a.id) && msg.includes('395006'));
  assert.ok(!msg.includes('Email:'), 'empty email is omitted');
  assert.throws(() => createOrder([], good));
});

test('pagination shows first, last and neighbours with gaps', async () => {
  const { pageList } = await import('../src/pages/shop');
  assert.deepEqual(pageList(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageList(1, 9), [1, 2, 3, 4, '…', 9]);
  assert.deepEqual(pageList(5, 9), [1, '…', 4, 5, 6, '…', 9]);
  assert.deepEqual(pageList(9, 9), [1, '…', 6, 7, 8, 9]);
});
