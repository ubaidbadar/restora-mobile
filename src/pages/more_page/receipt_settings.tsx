import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { z } from 'zod';
import type RestaurantSettings from '@shared/restaurant_settings';
import FormSheet from '@/components/form_sheet';
import api from '@/config/api';
import settingsSchema from '@/constants/settings_schema';
import useAuthStore from '@/store/auth_store';
import type Order from '@/types/order';
import Button from '@/ui/button';
import Input from '@/ui/input';
import Tabs from '@/ui/tabs';
import Toggle from '@/ui/toggle';
import fieldError from '@/utils/field_error';
import printOrder from '@/utils/print_order';
import preferences from '@/utils/print_preferences';
import toast from '@/utils/toast';
import MoreRow from './more_row';
import MoreSection from './more_section';

const paper = [{ value: '80', label: '80 mm' }, { value: '58', label: '58 mm' }];
const customer = settingsSchema.pick({ receipt: true }).extend({ layout: z.enum(['professional', 'light']), width: z.enum(['58', '80']) });
const kitchen = settingsSchema.pick({ kitchen: true }).extend({ width: z.enum(['58', '80']), ticket: z.enum(['new', 'updated', 'cancelled']) });

function sample(ticket = 'new'): Order {
  return {
    _id: 'sample', branchId: 'sample', dailyToken: 'SAMPLE 12' + (ticket === 'new' ? '' : ' ' + ticket.toUpperCase()),
    createdAt: new Date().toISOString(), type: 'dine_in', tableName: '4', status: ticket === 'cancelled' ? 'cancelled' : 'new',
    items: [{ itemId: 'sample', name: 'Chicken biryani', qty: 2, price: 350, note: 'Less spicy' }],
    subtotal: 700, discount: 0, deliveryFee: 0, taxRate: 5, tax: 35, total: 735, paymentStatus: 'paid', paymentMethod: 'card',
  };
}

async function save(section: 'receipt' | 'kitchen', changes: Record<string, unknown>) {
  const { data } = await api.patch<RestaurantSettings>('/settings', { [section]: changes });
  const store = useAuthStore.getState();
  const settings = store.me?.workplace?.settings;
  if (settings) store.setSettings({ ...settings, ...data });
}

function ReceiptRow({ open, kind, value }: { open: () => void; kind: 'customer' | 'kitchen'; value: string }) {
  const { receipt } = useLocalSearchParams<{ receipt?: string }>();
  useEffect(() => {
    if (receipt === kind) {
      router.setParams({ receipt: '' });
      open();
    }
  }, [receipt, kind, open]);
  return kind === 'customer'
    ? <MoreRow first icon="receipt-outline" label="Customer receipt" value={value} onPress={open} />
    : <MoreRow icon="restaurant-outline" label="Kitchen receipt" value={value} onPress={open} />;
}

export default function ReceiptSettings() {
  const settings = useAuthStore(state => state.me?.workplace?.settings);
  const [local, setLocal] = useState<Awaited<ReturnType<typeof preferences.read>>>();
  useEffect(() => {
    void preferences.read().then(setLocal);
    return preferences.subscribe(setLocal);
  }, []);
  if (!settings || !local) return null;
  const receipt = { ntn: '', strn: '', footer: '', showVerificationQr: false, ...settings.receipt };
  const layout = settings.kitchen?.layout ?? 'standard';
  return (
    <MoreSection title="Receipts">
      <FormSheet title="Customer receipt" schema={customer} defaultValues={{ receipt, width: local.width, layout: local.layout }}
        onSave={async values => {
          const changes = Object.fromEntries(Object.entries(values.receipt).filter(([key, value]) => receipt[key as keyof typeof receipt] !== value));
          if (Object.keys(changes).length) await save('receipt', changes);
          const next = { ...await preferences.read(), layout: values.layout, width: values.width };
          await preferences.save(next);
          toast.success('Customer receipt saved');
        }}
        fields={({ register, errors, watch }) => (
          <>
            <Text className="text-base font-medium text-ink">Layout and paper on this device</Text>
            <Tabs {...register('layout')} options={[{ value: 'light', label: 'Light' }, { value: 'professional', label: 'Professional' }]} />
            <Tabs {...register('width')} options={paper} />
            <Text className="text-base font-medium text-ink">All branches</Text>
            {['ntn', 'strn', 'footer'].map(key => (
              <Input key={key} label={key === 'footer' ? 'Closing line' : key.toUpperCase()} maxLength={key === 'footer' ? 160 : 30}
                {...register('receipt.' + key)} error={fieldError(errors, 'receipt.' + key)} />
            ))}
            <Toggle label="Invoice verification QR" hint="Customers can verify their invoice online." {...register('receipt.showVerificationQr')} />
            <Button variant="outline" onPress={() => void printOrder(sample(), 'receipt', { ...watch('receipt'), layout: watch('layout'), paper: watch('width') })}>Preview and print sample</Button>
          </>
        )}
        component={({ open }) => <ReceiptRow kind="customer" value={local.layout === 'light' ? 'Light' : 'Professional'} open={open} />}
      />
      <FormSheet title="Kitchen receipt" schema={kitchen} defaultValues={{ kitchen: { layout }, width: local.width, ticket: 'new' }}
        onSave={async values => {
          if (values.kitchen.layout !== layout) await save('kitchen', values.kitchen);
          toast.success('Kitchen receipt saved');
        }}
        fields={({ register, watch }) => (
          <>
            <Text className="text-base font-medium text-ink">Kitchen layout for all branches</Text>
            <Tabs {...register('kitchen.layout')} options={[{ value: 'standard', label: 'Standard' }, { value: 'lite', label: 'Light' }]} />
            <Text className="text-sm text-muted">Preview a sample ticket. Set the actual paper width under Printers.</Text>
            <Tabs {...register('width')} options={paper} />
            <Tabs {...register('ticket')} options={[{ value: 'new', label: 'New' }, { value: 'updated', label: 'Updated' }, { value: 'cancelled', label: 'Cancelled' }]} />
            <Button variant="outline" onPress={() => void printOrder(sample(watch('ticket')), 'kitchen', { kitchenLayout: watch('kitchen.layout'), paper: watch('width') })}>Preview and print sample</Button>
          </>
        )}
        component={({ open }) => <ReceiptRow kind="kitchen" value={layout === 'lite' ? 'Light' : 'Standard'} open={open} />}
      />
    </MoreSection>
  );
}
