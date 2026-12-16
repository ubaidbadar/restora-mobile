import { useWatch } from 'react-hook-form';
import type Customer from '@/types/customer';
import useGet from '@/hooks/useGet';
import Chips from '@/ui/chips';
import Can from '@/components/can';
import { View } from 'react-native';
import type FormComponentProps from '@/types/form_component_props';
import AmountField from '@/ui/amount_field';
import Input from '@/ui/input';
import fieldError from '@/utils/field_error';

/** Shown only for delivery orders. */
function SavedAddresses({ id, choose }: { id: string; choose: (value: string) => void }) {
  const { data } = useGet<Customer>('/customers/' + encodeURIComponent(id));
  const addresses = data?.addresses?.filter(Boolean) ?? [];
  if (!addresses.length) return null;
  return <Chips wrap options={addresses.map(value => ({ value, label: value }))} onChange={choose} />;
}

export default function DeliveryFields({ register, errors, control, setValue }: FormComponentProps) {
  const id = useWatch({ control, name: 'customerId' });
  return (
    <View className="gap-4">
      {id && <Can permission="customers:view"><SavedAddresses key={id} id={id} choose={value => setValue('address', value, { shouldDirty: true, shouldValidate: true })} /></Can>}
      <Input label="Address" required multiline {...register('address')} error={fieldError(errors, 'address')} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Input label="Area" autoCapitalize="words" {...register('area')} />
        </View>
        <View className="flex-1">
          <Input label="Rider" autoCapitalize="words" {...register('rider')} />
        </View>
      </View>
      <AmountField label="Delivery fee" {...register('deliveryFee')} error={fieldError(errors, 'deliveryFee')} />
    </View>
  );
}
