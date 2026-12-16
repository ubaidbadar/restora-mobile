import type CartItem from '@/types/cart_item';

/** A price in the API payload is a request to override the menu. Keep preview data on the phone. */
export default function orderLines(items: CartItem[]) {
  return items.map(({ itemId, sizeId, addonIds, note, qty, price, priceOverridden, savedPrice }) => ({
    itemId, sizeId, addonIds, note, qty,
    ...(priceOverridden || (savedPrice !== undefined && price !== savedPrice) ? { price } : {}),
  }));
}
