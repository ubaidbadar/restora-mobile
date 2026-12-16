import preferences from './print_preferences';
import api from '@/config/api';
import type Order from '@/types/order';
import useOutboxStore from '@/store/outbox_store';
import printOrder from './print_order';
import toast from './toast';

/** Online slips use the desktop queue; offline slips use the phone's print dialog. */
export default async function printSlip(order: Order, kind: 'kitchen' | 'receipt') {
  const saved = await preferences.read();
  if (saved.destination === 'device' || order.pendingSync || order.paymentPendingSync || !useOutboxStore.getState().online) {
    await printOrder(order, kind);
    return;
  }
  const localCopy = kind === 'kitchen' ? { ...order, dailyToken: String(order.dailyToken) + ' REPRINT' } : order;
  let accepted = false;
  try {
    const layout = kind === 'receipt' ? { layout: saved.layout } : {};
    const { data } = await api.post<{ queued: number; jobIds?: string[] }>('/print-jobs', { orderId: order._id, kind, ...layout });
    if (data.queued > 0) {
      accepted = true;
      toast.info('Queued · Waiting for Restora PC');
      if (!data.jobIds?.length) {
        toast.warning('Desktop confirmation unavailable. Check the printer before reprinting.');
        return;
      }
      for (const delay of [2500, 3500, 5000]) {
        await new Promise(resolve => setTimeout(resolve, delay));
        const result = await api.get<{ status: string }>('/print-jobs/status', {
          params: { ids: data.jobIds.join(',') }, timeout: 4000,
        });
        if (result.data.status === 'submitted') {
          toast.success('Submitted to Windows. Check printer output.');
          return;
        }
        if (result.data.status === 'failed') break;
      }
      toast.warning('Desktop printing unconfirmed. Check the printer first to avoid a duplicate.', {
        label: 'Print here', onClick: () => void printOrder(localCopy, kind),
      });
      return;
    }
    await printOrder(localCopy, kind);
  } catch (error) {
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (!accepted && status === 409) {
      toast.warning('No online desktop printer available. Opening phone printing.');
      await printOrder(localCopy, kind);
      return;
    }
    // A lost HTTP response can mean the job WAS queued. Do not automatically print twice.
    toast.warning('Could not confirm whether the desktop received this slip. Check the printer before reprinting.', {
      label: 'Print here', onClick: () => void printOrder(localCopy, kind),
    });
  }
}
