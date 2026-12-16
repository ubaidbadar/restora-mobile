import PrinterMargins from '@/components/printer_margins';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import FormSheet from '@/components/form_sheet';
import Icon from '@/ui/icon';
import Tabs from '@/ui/tabs';
import preferences from '@/utils/print_preferences';
import toast from '@/utils/toast';

export default function PhonePrinter() {
  const [current, setCurrent] = useState<Awaited<ReturnType<typeof preferences.read>>>();
  useEffect(() => {
    void preferences.read().then(setCurrent);
    return preferences.subscribe(setCurrent);
  }, []);
  if (!current) return null;
  return (
    <FormSheet
      title="Print on this device"
      schema={preferences.schema}
      defaultValues={current}
      onSave={async (values) => {
        await preferences.save(values);
        toast.success('Print settings saved');
      }}
      fields={(form) => (
        <>
          <Text className="text-base font-medium text-ink">Print destination</Text>
          <Tabs options={[{ value: 'desktop', label: 'Restora POS' }, { value: 'device', label: 'This phone' }]} {...form.register('destination')} />
          <Text className="text-base font-medium text-ink">Paper width</Text>
          <Tabs options={[{ value: '58', label: '58 mm' }, { value: '80', label: '80 mm' }]} {...form.register('width')} />
          <Text className="text-base font-medium text-ink">Customer receipt</Text>
          <Tabs options={[{ value: 'light', label: 'Light' }, { value: 'professional', label: 'Professional' }]} {...form.register('layout')} />
          <PrinterMargins {...form} />
          <Text className="text-sm text-muted">Select matching paper in the print dialog. Receipt style also applies to receipts sent to Restora POS.</Text>
        </>
      )}
      component={({ open }) => (
        <Pressable accessibilityRole="button" onPress={open} className="min-h-14 flex-row items-center gap-3 rounded-card border border-border bg-surface p-4 active:bg-sunken">
          <Icon name="print-outline" size={20} />
          <View className="flex-1 gap-1">
            <Text className="text-base font-medium text-ink">This device · {current.destination === 'device' ? 'Print here' : 'Prefer Windows'}</Text>
            <Text className="text-sm text-muted">{current.width} mm · {current.layout === 'light' ? 'Light' : 'Professional'}</Text>
          </View>
          <Icon name="chevron-forward" size={18} />
        </Pressable>
      )}
    />
  );
}
