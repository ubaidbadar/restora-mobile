import { Text, View } from 'react-native';
import { useWatch } from 'react-hook-form';
import { z } from 'zod';
import Can from '@/components/can';
import FormSheet from '@/components/form_sheet';
import Button from '@/ui/button';
import Input from '@/ui/input';
import QtyStepper from '@/components/qty_stepper';
import type CartItem from '@/types/cart_item';
import type FormComponentProps from '@/types/form_component_props';
import fieldError from '@/utils/field_error';
import formatRs from '@/utils/format_rs';
import lineDetails from '@/utils/line_details';
import setQty from '@/utils/set_qty';

const unitPrice = z.object({
  price: z.string().trim().min(1, 'Enter a price').transform(Number).pipe(z.number().min(0, 'Enter 0 or more')),
});

/** The lines in the cart. Reads `items` from the form and writes quantity changes back with setValue. */
export default function CartLines({ control, setValue, errors }: FormComponentProps) {
  const items: CartItem[] = useWatch({ control, name: 'items' }) ?? [];
  const error = fieldError(errors, 'items');

  if (!items.length) {
    return (
      <Text
        accessibilityRole={error ? 'alert' : undefined}
        className={`rounded-control border border-dashed px-3 py-5 text-center text-sm ${error ? 'border-danger-300 text-danger-700' : 'border-border-strong text-muted'}`}
      >
        {error ?? 'Tap a dish to add it.'}
      </Text>
    );
  }

  return (
    <View>
      {items.map((line, index) => (
        <View key={line.key} className={`flex-row items-center gap-3 py-2.5 ${index ? 'border-t border-border' : ''}`}>
          <View className="flex-1">
            <Text numberOfLines={1} className="text-base font-medium text-ink">
              {line.name}
            </Text>
            {lineDetails(line) !== '' && <Text className="text-sm text-body">{lineDetails(line)}</Text>}
            {line.note && <Text className="text-sm italic text-muted">“{line.note}”</Text>}
            <Text className="text-sm text-muted">{formatRs(line.price)} each · {formatRs(line.price * line.qty)}</Text>
            {line.menuPrice !== undefined && line.price !== line.menuPrice && (
              <Can permission="orders:discount">
                <Button variant="primaryLink" size="sm" className="self-start" onPress={() => {
                  const price = line.menuPrice ?? line.price;
                  setValue('items.' + index, { ...line, price, priceOverridden: price !== (line.savedPrice ?? price) }, { shouldDirty: true });
                }}>{'Restore menu price · ' + formatRs(line.menuPrice)}</Button>
              </Can>
            )}
            <Can permission="orders:discount">
              <FormSheet
                title={line.name}
                schema={unitPrice}
                defaultValues={{ price: String(line.price) }}
                onSave={({ price }) => {
                  const menuPrice = line.menuPrice ?? line.price;
                  setValue('items.' + index, { ...line, price, menuPrice, priceOverridden: price !== (line.savedPrice ?? menuPrice) }, { shouldDirty: true });
                }}
                fields={({ register, errors: priceErrors }) => (
                  <Input label="Unit price (Rs)" hint={'Menu price ' + formatRs(line.menuPrice ?? line.price)}
                    keyboardType="decimal-pad" selectTextOnFocus {...register('price')} error={fieldError(priceErrors, 'price')} />
                )}
                component={({ open }) => <Button variant="ghost" className="self-start" onPress={open}>Edit price</Button>}
              />
            </Can>
          </View>
          <QtyStepper itemId={line.key} name={line.name} qty={line.qty} onChange={(key, qty) => setValue('items', setQty(items, key, qty), { shouldDirty: true })} />
        </View>
      ))}
    </View>
  );
}
