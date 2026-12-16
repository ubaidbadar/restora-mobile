import { useState } from 'react';
import { Text, View } from 'react-native';
import { useWatch } from 'react-hook-form';
import type FormComponentProps from '@/types/form_component_props';
import AmountField from '@/ui/amount_field';
import Button from '@/ui/button';
import calcTotals from '@/utils/calc_totals';
import fieldError from '@/utils/field_error';
import formatRs from '@/utils/format_rs';
import parseAmount from '@/utils/parse_amount';

export default function DiscountField({ register, errors, control, setValue }: FormComponentProps) {
  const [open, setOpen] = useState(false);
  const [value, items] = useWatch({ control, name: ['discount', 'items'] });
  const error = fieldError(errors, 'discount');
  const entered = parseAmount(value);
  const applied = calcTotals(items ?? [], entered, 0).discount;
  if (!open && !entered && !error) {
    return <Button variant="primaryLink" icon="add" className="self-start" onPress={() => setOpen(true)}>Add discount</Button>;
  }
  return (
    <View className="gap-2">
      <AmountField label="Discount" {...register('discount')} error={error} />
      {entered > applied && <Text accessibilityRole="alert" className="text-sm text-muted">{'Discounts cannot exceed the subtotal. Applied ' + formatRs(applied) + '.'}</Text>}
      <Button variant="ghost" size="sm" className="self-start" onPress={() => {
        setValue('discount', 0, { shouldDirty: true, shouldValidate: true });
        setOpen(false);
      }}>Remove discount</Button>
    </View>
  );
}
