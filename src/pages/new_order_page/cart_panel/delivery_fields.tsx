import { useEffect } from 'react';
import completeAddress from '@/utils/complete_address';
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
function SavedAddresses({ id, setValue, watch }: Pick<FormComponentProps, 'setValue' | 'watch'> & { id: string }) {
  const { data } = useGet<Customer>('/customers/' + encodeURIComponent(id));
  const profile = data?._id === id ? data : undefined;
  useEffect(() => {
    if (!profile || watch('customerId') !== id || watch('address') != null) return;
    const address = completeAddress(profile.addresses?.find(saved => saved.trim()), profile.area);
    if (address) setValue('address', address);
  }, [id, profile, setValue, watch]);
  const addresses = [...new Set((profile?.addresses ?? []).flatMap(saved => {
    const value = saved.trim() && completeAddress(saved, profile?.area);
    return value ? [value] : [];
  }))];
  if (!addresses.length) return null;
  return <Chips wrap value={watch('address')} options={addresses.map(value => ({ value, label: value }))}
    onChange={value => setValue('address', value, { shouldDirty: true, shouldValidate: true })} />;
}

export default function DeliveryFields({ register, errors, control, setValue, watch }: FormComponentProps) {
  const id = useWatch({ control, name: 'customerId' });
  return (
    <View className="gap-4">
      {id && <Can permission="customers:view"><SavedAddresses key={id} id={id} watch={watch} setValue={setValue} /></Can>}
      <Input label="Complete address" placeholder="Street, building, area, city" required multiline {...register('address')} error={fieldError(errors, 'address')} />
      <Input label="Rider" autoCapitalize="words" {...register('rider')} />
      <AmountField label="Delivery fee" {...register('deliveryFee')} error={fieldError(errors, 'deliveryFee')} />
    </View>
  );
}
