import { View } from 'react-native';
import { useWatch } from 'react-hook-form';
import type FormComponentProps from '@/types/form_component_props';
import Input from '@/ui/input';
import Tabs from '@/ui/tabs';
import fieldError from '@/utils/field_error';

export default function ServiceChargeField({ register, errors, control }: FormComponentProps) {
  const [type, kind] = useWatch({ control, name: ['type', 'serviceChargeType'] });
  if (type !== 'dine_in') return null;
  return (
    <View className="gap-2">
      <Tabs options={[{ value: 'percentage', label: 'Percent' }, { value: 'fixed', label: 'Fixed' }]} {...register('serviceChargeType')} />
      <Input label={kind === 'fixed' ? 'Service charge (Rs)' : 'Service charge (%)'} placeholder="0" keyboardType="decimal-pad"
        {...register('serviceChargeValue')} error={fieldError(errors, 'serviceChargeValue')} />
    </View>
  );
}
