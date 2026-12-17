import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import type FormComponentProps from '@/types/form_component_props';
import removeSchema from '@shared/order_remove_schema';
import idListField from '@/utils/id_list_field';
import Form from '@/ui/form';
import FieldError from '@/ui/field_error';
import getCache from '@/store/get_cache';
import { Text, View } from 'react-native';
import api from '@/config/api';
import useGet from '@/hooks/useGet';
import STATUS_LABELS from '@/constants/status_labels';
import type OverlayProps from '@/types/overlay_props';
import type OrderHistory from '@/types/order_history';
import Button from '@/ui/button';
import CheckList from '@/ui/check_list';
import Input from '@/ui/input';
import SheetPanel from '@/ui/sheet_panel';
import formatRs from '@/utils/format_rs';
import reconcileRemovedOrders from '@/utils/reconcile_removed_orders';
import toast from '@/utils/toast';
import LoadMore from './order_history/load_more';

const removalFormSchema = removeSchema.extend({ ids: idListField.pipe(removeSchema.shape.ids) });

interface RemoveOrdersPanelProps extends OverlayProps {
  params: Record<string, string | undefined>;
}

/** A deliberate online-only action, separate from swipes, payment, and the normal order cards. */
export default function RemoveOrdersPanel({ params, ...overlay }: RemoveOrdersPanelProps) {
  const { data, loading, error, get, update } = useGet<OrderHistory>('/orders/history', { params });
  const [review, setReview] = useState(false);
  const rows = data?.orders ?? [];

  return (
    <SheetPanel {...overlay} title={review ? 'Confirm removal' : 'Remove orders'} full>
      <Form schema={removalFormSchema} defaultValues={{ ids: [], reason: '' }} className="gap-4"
        onSubmit={async ({ data: form, onSuccess }) => {
          if (!review) return;
          const scopeKey = getCache.keyOf('/orders');
          const { data: result } = await api.post<{ ids: string[] }>('/orders/remove', form);
          reconcileRemovedOrders(result.ids, scopeKey);
          toast.success(`${result.ids.length} ${result.ids.length === 1 ? 'order' : 'orders'} removed`);
          onSuccess('');
          overlay.close();
        }}
        component={form => <RemoveFields form={form} rows={rows} data={data} loading={loading} error={error} get={get} update={update} params={params} review={review} setReview={setReview} />}
      />
    </SheetPanel>
  );
}

function RemoveFields({ form, rows, data, loading, error, get, update, params, review, setReview }: {
  form: FormComponentProps;
  rows: OrderHistory['orders'];
  data: OrderHistory | undefined;
  loading: boolean;
  error?: string;
  get: () => void;
  update: (updater: (current: OrderHistory | undefined) => OrderHistory | undefined) => void;
  params: Record<string, string | undefined>;
  review: boolean;
  setReview: (value: boolean) => void;
}) {
  const { register, control, setValue, errors, error: saveError, loading: busy, onSubmit } = form;

  const ids = idListField.parse(useWatch({ control, name: 'ids' }));
  const selectable = rows.slice(0, 100);
  const allSelected = selectable.length > 0 && selectable.every(row => ids.includes(row._id));
  const reason = String(useWatch({ control, name: 'reason' }) ?? '');
  return <>{review ? (
        <>
          <Text className="text-base font-semibold text-ink">Permanently remove {ids.length} order(s)?</Text>
          <Text className="text-base text-body">These orders will disappear from history and sales. Linked khata and customer totals will be corrected. Audit history remains. No cash or digital refund is sent automatically.</Text>
          <Input label="Reason" placeholder="Why are you removing these orders?" required multiline maxLength={200} {...register('reason')} error={errors.reason?.message as string | undefined} editable={!busy} />
          <Button variant="destructive" disabled={busy || !reason.trim() || !ids.length || ids.length > 100} onPress={onSubmit}>{busy ? 'Removing…' : `Remove ${ids.length} order(s)`}</Button>
          <Button variant="ghost" disabled={busy} onPress={() => setReview(false)}>Back to selection</Button>
        </>
      ) : (
        <>
          <Text className="text-sm text-muted">Select up to 100 orders matching the current filters. Only saved orders can be removed.</Text>
          {loading ? <Text className="text-body">Loading orders…</Text> : error && !data ? <Button variant="secondary" onPress={() => get()}>Try again</Button> : rows.length === 0 ? <Text className="text-body">No orders match these filters.</Text> : (
            <>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-ink">{ids.length} selected</Text>
                <Button size="sm" variant="ghost" onPress={() => setValue('ids', allSelected ? [] : selectable.map(row => row._id))}>{allSelected ? 'Clear selection' : 'Select loaded (max 100)'}</Button>
              </View>
              <CheckList {...register('ids')} label="Orders" options={rows.map(row => ({
                value: row._id,
                label: `#${row.dailyToken} · ${row.customer?.name ?? 'Walk-in'} · ${formatRs(row.total)}`,
                hint: `${row.dayKey} · ${STATUS_LABELS[row.status]} · ${row.paymentStatus === 'khata' ? 'On khata' : row.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}`,
              }))} />
              {data?.next && <LoadMore params={params} next={data.next} onLoaded={page => update(current => current && { ...current, orders: [...current.orders, ...page.orders], next: page.next })} />}
            </>
          )}
          <Button disabled={!ids.length || ids.length > 100} onPress={() => setReview(true)}>Review removal</Button>
          {ids.length > 100 && <Text className="text-sm text-danger-700">Select no more than 100 orders per batch.</Text>}
        </>
      )}<FieldError>{saveError}</FieldError></>;
}
