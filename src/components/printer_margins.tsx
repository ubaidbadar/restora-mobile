import { Text, View } from 'react-native';
import type FormComponentProps from '@/types/form_component_props';
import Button from '@/ui/button';
import Input from '@/ui/input';
import Toggle from '@/ui/toggle';
import fieldError from '@/utils/field_error';

export default function PrinterMargins({ register, errors, setValue }: FormComponentProps) {
  return (
    <>
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-medium text-ink">Print margins (mm)</Text>
        <Button variant="primaryLink" size="sm" onPress={() => {
          for (const side of ['top', 'bottom', 'left', 'right']) setValue('calibration.margins.' + side, '0', { shouldDirty: true, shouldValidate: true });
        }}>Reset margins</Button>
      </View>
      {[['Top', 'Bottom'], ['Left', 'Right']].map(pair => (
        <View key={pair[0]} className="flex-row gap-3">
          {pair.map(label => {
            const name = 'calibration.margins.' + label.toLowerCase();
            return (
              <View key={name} className="flex-1">
                <Input label={label} keyboardType="decimal-pad" selectTextOnFocus {...register(name)} error={fieldError(errors, name)} />
              </View>
            );
          })}
        </View>
      ))}
      <Toggle label="Darker text" {...register('calibration.darkerText')} />
    </>
  );
}
