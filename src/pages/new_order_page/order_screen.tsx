import { useEffect, useState } from 'react';
import { z } from 'zod';
import FormSheet from '@/components/form_sheet';
import IconButton from '@/ui/icon_button';
import Tabs from '@/ui/tabs';
import offlineDb from '@/utils/offline_db';
import { Stack } from 'expo-router';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import WIDE_WIDTH from '@/constants/wide_width';
import type FormComponentProps from '@/types/form_component_props';
import CartPanel from './cart_panel';
import CartSheet from './cart_sheet';
import CustomerStep from './customer_step';
import type Editing from './editing';
import LeaveGuard from './leave_guard';
import MenuPicker from './menu_picker';
import PlaceOrderBar from './place_order_bar';

/**
 * Phones: the customer and the menu fill the screen, the order waits in a bar at the bottom and opens in a sheet.
 * Tablets: the menu on the left, the order beside it, always in view.
 */
const layoutSchema = z.object({ panel: z.enum(['column', 'drawer']), density: z.enum(['comfortable', 'balanced', 'compact']) });
const defaultLayout = { panel: 'column', density: 'balanced' } as const;

export default function OrderScreen({ editing, ...props }: FormComponentProps & { editing?: Editing }) {
  const tablet = useWindowDimensions().width >= WIDE_WIDTH;
  const [layout, setLayout] = useState<z.infer<typeof layoutSchema>>(defaultLayout);
  useEffect(() => {
    void offlineDb.get('order-layout').then(value => {
      const result = layoutSchema.safeParse(value);
      if (result.success) setLayout(result.data);
    }).catch(() => undefined);
  }, []);
  const wide = tablet && layout.panel === 'column';
  const submitLabel = editing ? 'Save changes' : 'Place order';
  const customer = <CustomerStep {...props} picked={editing?.order.customer} />;

  return (
    <>
      <Stack.Screen options={{ title: editing ? `Edit order #${editing.order.dailyToken}` : 'New order', headerRight: () => (
        <FormSheet title="Order layout" schema={layoutSchema} defaultValues={layout}
          fields={({ register }) => (
            <>
              <Tabs options={[{ value: 'comfortable', label: 'List' }, { value: 'balanced', label: 'Balanced' }, { value: 'compact', label: 'Compact' }]} {...register('density')} />
              {tablet && <Tabs options={[{ value: 'column', label: 'Side panel' }, { value: 'drawer', label: 'Drawer' }]} {...register('panel')} />}
            </>
          )}
          onSave={async data => {
            const next = layoutSchema.parse(data);
            await offlineDb.set('order-layout', next);
            setLayout(next);
          }}
          component={({ open }) => <IconButton icon="options-outline" variant="soft" label="Order layout" onPress={open} />}
        />
      ) }} />
      <LeaveGuard control={props.control} message={props.message} />
      {wide ? (
        <View className="flex-1 flex-row">
          <View className="flex-1">
            <MenuPicker density={layout.density} {...props} header={customer} wide />
          </View>
          <View className="w-96 border-s border-border bg-surface">
            <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerClassName="gap-5 p-5">
              <CartPanel {...props} editing={Boolean(editing)} />
            </ScrollView>
            <PlaceOrderBar {...props} submitLabel={submitLabel} />
          </View>
        </View>
      ) : (
        <>
          <MenuPicker density={layout.density} {...props} header={customer} />
          <CartSheet {...props} editing={Boolean(editing)} submitLabel={submitLabel} />
        </>
      )}
    </>
  );
}
