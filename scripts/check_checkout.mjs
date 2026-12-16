import completeAddress from '../src/utils/complete_address.ts';
import assert from 'node:assert/strict';
import calcTotals from '../src/utils/calc_totals.ts';
import orderLines from '../src/pages/new_order_page/order_lines.ts';

const line = { itemId: 'rice', sizeId: 'medium', qty: 2, price: 500, addonIds: [] };
assert.deepEqual(calcTotals([line], 100, 16, 0, 'percentage', 10), {
  subtotal: 1000, discount: 100, tax: 144, serviceCharge: 90, total: 1134,
});
assert.equal(calcTotals([line], 100, 5, 0, 'fixed', 50).total, 995);
assert.equal(calcTotals([line], 2000, 16, 0, 'percentage', 10).total, 0);
assert.equal(calcTotals([line], 0, 16, 100).total, 1260);
assert.equal('price' in orderLines([line])[0], false);
assert.equal('price' in orderLines([{ ...line, savedPrice: 500 }])[0], false);
assert.equal(orderLines([{ ...line, priceOverridden: true, price: 0 }])[0].price, 0);
assert.equal(orderLines([{ ...line, savedPrice: 400 }])[0].price, 500);
console.log('Checkout totals and API line payload checks passed');

assert.equal(completeAddress(' Lane 6 ', ' Canal Road '), 'Canal Road, Lane 6');
assert.equal(completeAddress('Lane 6, CANAL ROAD', 'Canal Road'), 'Lane 6, CANAL ROAD');
assert.equal(completeAddress(' ', 'Canal Road'), 'Canal Road');
assert.equal(completeAddress(' ', ''), undefined);
