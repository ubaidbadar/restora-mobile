import can from '@shared/can';
import Toggle from '@/ui/toggle';
import changeOrder from './change_order';
import { useState } from 'react';
import { uuid } from 'expo-modules-core';
import type PaymentMethod from '@/types/payment_method';
import Button from '@/ui/button';
import Input from '@/ui/input';
import Chips from '@/ui/chips';
import { Pressable, Text } from 'react-native';
import api from '@/config/api';
import PAYMENT_LABELS from '@/constants/payment_labels';
import PAYMENT_METHODS from '@/constants/payment_methods';
import useAuthStore from '@/store/auth_store';
import type Order from '@/types/order';
import type OverlayProps from '@/types/overlay_props';
import SheetPanel from '@/ui/sheet_panel';
import calcTotals from '@/utils/calc_totals';
import formatRs from '@/utils/format_rs';
import getAxiosMessage from '@/utils/get_axios_message';
import toast from '@/utils/toast';

interface PayOrderPanelProps extends OverlayProps {
  order: Order;
  onOrderUpdated: (order: Order) => void;
}

/** Record payment: one tap on how the customer paid, each with its own total (tax depends on it). */
export default function PayOrderPanel({ order, onOrderUpdated, ...overlay }: PayOrderPanelProps) {
  const taxByPaymentMethod = useAuthStore((state) => state.me!.workplace!.settings.taxByPaymentMethod);

  const [form, setForm] = useState(() => ({
    complete: false, split: false, busy: false, first: 'cash' as PaymentMethod, second: 'cash' as PaymentMethod | 'khata',
    amount: '', requestId: uuid.v4(),
  }));
  const totalBy = (method: PaymentMethod) => calcTotals(order.items, order.discount, taxByPaymentMethod[method] ?? 0,
    order.deliveryFee, order.type === 'dine_in' ? order.serviceChargeType : undefined, order.serviceChargeValue).total;

  const workplace = useAuthStore(state => state.me?.workplace);
  const canComplete = can(workplace, 'orders:update') && order.status !== 'completed';
  const completion = canComplete && <Toggle label="Mark order as complete" value={form.complete} onChange={complete => setForm({ ...form, complete })} />;
  const pay = async (method: PaymentMethod, payments?: Order['payments'], khata = false) => {
    if (form.busy || order.pendingSync || order.paymentPendingSync || order.paymentStatus !== 'unpaid' ||
        order.status === 'pending' || order.status === 'cancelled' || !can(workplace, 'orders:payment') || (khata && !order.customerId)) return;
    setForm({ ...form, busy: true });
    try {
      const { data } = await api.post<Order>(`/orders/${order._id}/payment`, {
        paymentRequestId: form.requestId,
        ...(khata ? { paymentStatus: 'khata' } : {}),
        ...(payments ? { paymentMethod: 'split', payments } : { paymentMethod: method }),
      });
      overlay.close();
      onOrderUpdated(data);
      const message = (khata ? 'Added to khata' : 'Payment recorded') + ' for order #' + order.dailyToken;
      if (form.complete && canComplete && data.status !== 'completed' && data.status !== 'cancelled') {
        toast.success(message);
        changeOrder(data, 'patch', '/orders/' + data._id, { status: 'completed' }, message + '. Order completed', onOrderUpdated);
      } else toast.success(message);
    } catch (err) {
      setForm({ ...form, busy: false });
      toast.error(getAxiosMessage(err));
    }
  };

  const title = `Order #${order.dailyToken}${order.tableName ? ' · ' + order.tableName : ''}`;
  if (form.busy) return <SheetPanel {...overlay} title={title}><Text className="text-base text-body">Recording payment…</Text></SheetPanel>;
  if (form.split) {
    const options = PAYMENT_METHODS.map(value => ({ value, label: PAYMENT_LABELS[value] }));
    const rate = taxByPaymentMethod[form.first] ?? 0;
    const matching: { value: string; label: string }[] = options.filter(({ value }) => (taxByPaymentMethod[value] ?? 0) === rate);
    if (order.customerId && rate === (taxByPaymentMethod.cash ?? 0)) matching.push({ value: 'khata', label: 'Khata' });
    const total = totalBy(form.first);
    const paid = Number(form.amount);
    const balance = total - paid;
    const valid = Number.isSafeInteger(paid) && paid > 0 && Number.isSafeInteger(balance) && balance > 0 && matching.some(o => o.value === form.second);
    return (
      <SheetPanel {...overlay} title={title} onBack={() => setForm({ ...form, split: false })}>
        {completion}
        <Text className="text-base font-medium text-ink">First payment · Total {formatRs(total)}</Text>
        <Chips wrap options={options} value={form.first} onChange={(value) => {
          const first = value as PaymentMethod;
          setForm({ ...form, first, second: first, amount: '' });
        }} />
        <Input label="Amount received (Rs)" keyboardType="number-pad" value={form.amount}
          onChangeText={amount => { if (/^[0-9]*$/.test(amount)) setForm({ ...form, amount }); }}
          error={form.amount && !valid ? 'Enter a whole amount below the total' : undefined} />
        <Text className="text-base font-medium text-ink">Balance · {formatRs(valid ? balance : total)}</Text>
        <Chips wrap options={matching} value={form.second} onChange={value => setForm({ ...form, second: value as typeof form.second })} />
        <Text className="text-sm text-muted">Both parts use {rate}% tax. Khata requires a saved customer and the cash tax rate.</Text>
        <Button disabled={!valid} onPress={() => void pay(form.first, [
          { method: form.first, amount: paid }, { method: form.second, amount: balance },
        ])}>{form.second === 'khata' ? 'Record part payment' : 'Record split payment'}</Button>
      </SheetPanel>
    );
  }

  return (
    <SheetPanel {...overlay} title={title}>
      <Text className="text-sm text-muted">How did the customer pay? Tax depends on it, so each way shows its own total.</Text>
      {completion}
      {PAYMENT_METHODS.map((method) => (
        <Pressable
          key={method}
          accessibilityRole="button"
          onPress={() => void pay(method)}
          className="min-h-14 flex-row items-center justify-between rounded-control border border-border-strong bg-surface px-4 active:bg-sunken"
        >
          <Text className="text-base font-medium text-ink">{PAYMENT_LABELS[method]}</Text>
          <Text className="text-base font-semibold text-ink">{formatRs(totalBy(method))}</Text>
        </Pressable>
      ))}
      {order.customerId && <Button variant="outline" onPress={() => void pay('cash', undefined, true)}>{'Add to khata · ' + formatRs(totalBy('cash'))}</Button>}
      <Button variant="outline" onPress={() => setForm({ ...form, split: true })}>Split bill</Button>
    </SheetPanel>
  );
}
