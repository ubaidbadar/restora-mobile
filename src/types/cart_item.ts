import type OrderItem from './order_item';

/** A line in the New order cart: what was picked, so the server can price it. Same dish + size + add-ons + note = same line. */
export default interface CartItem extends OrderItem {
  priceOverridden?: boolean;
  savedPrice?: number;
  key: string;
  sizeId?: string;
  addonIds: string[];
}
