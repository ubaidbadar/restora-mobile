import type Order from '@/types/order';
import PAYMENT_LABELS from '@/constants/payment_labels';
import formatRs from './format_rs';

export default function paymentBreakdown(payments: Order['payments']) {
  return payments?.map(({ method, amount }) => ({
    label: method === 'khata' ? 'Khata balance' : PAYMENT_LABELS[method],
    value: formatRs(amount),
  })) ?? [];
}

