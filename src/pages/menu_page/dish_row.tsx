import { Pressable, Switch, Text, View } from 'react-native';
import can from '@shared/can';
import FormSheet from '@/components/form_sheet';
import MenuPhoto from '@/components/menu_photo';
import api from '@/config/api';
import useAuthStore from '@/store/auth_store';
import type Menu from '@/types/menu';
import type MenuItem from '@/types/menu_item';
import Badge from '@/ui/badge';
import IconButton from '@/ui/icon_button';
import confirm from '@/utils/confirm';
import getAxiosMessage from '@/utils/get_axios_message';
import priceRange from '@/utils/price_range';
import toast from '@/utils/toast';
import DishFields from './dish_fields';
import dishFormValues from './dish_form_values';
import dishSchema from './dish_schema';

type Props = {
  dish: MenuItem;
  menu: Menu;
  categoryName?: string;
  soldOut: boolean;
  onSaved: (dish: MenuItem) => void;
  onDeleted: (id: string) => void;
};

/** One dish on the menu. The stock switch is for this branch only; edit and delete are icon buttons on the right. */
export default function DishRow({ dish, menu, categoryName, soldOut, onSaved, onDeleted }: Props) {
  const role = useAuthStore((s) => s.user?.role);
  const branch = useAuthStore((s) => s.workplace?.name) ?? 'this branch';
  const sizes = dish.sizes.length > 1 ? dish.sizes.map((size) => size.label).join(' · ') : '';
  const meta = [priceRange(dish.sizes), categoryName, sizes].filter(Boolean).join(' · ');
  const inStock = !soldOut;
  const editable = can(role, 'menu:update');

  const setInStock = (next: boolean) =>
    api
      .patch<MenuItem>(`/menu/items/${dish._id}/stock`, { soldOut: !next })
      .then((res) => {
        onSaved(res.data);
        toast.success(next ? `${dish.name} is back in ${branch}` : `${dish.name} marked sold out in ${branch}`);
      })
      .catch((err) => toast.error(getAxiosMessage(err)));

  const remove = () =>
    confirm({
      title: `Delete ${dish.name}?`,
      message: 'It leaves the menu of every branch for good. Past orders keep its name and price. To take it off only here, mark it sold out instead.',
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: () =>
        api
          .delete(`/menu/items/${dish._id}`)
          .then(() => {
            onDeleted(dish._id);
            toast.success(`${dish.name} deleted`);
          })
          .catch((err) => toast.error(getAxiosMessage(err))),
    });

  const body = (edit?: () => void) => (
    <View className="min-h-18 flex-row items-center gap-3 rounded-card border border-border bg-surface px-3 py-2.5">
      <Pressable accessibilityRole="button" accessibilityLabel={edit ? `Edit ${dish.name}` : dish.name} onPress={edit} disabled={!edit} className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-60">
        <MenuPhoto item={dish} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={2} className="text-base font-semibold text-ink">
            {dish.name}
          </Text>
          <Text numberOfLines={2} className="text-sm text-muted">
            {meta}
          </Text>
          {dish.archived && <Badge label="Archived" tone="neutral" />}
        </View>
      </Pressable>
      <View className="items-center gap-1">
        <Switch
          value={inStock}
          onValueChange={setInStock}
          accessibilityLabel={`${dish.name} in stock in ${branch}`}
          trackColorOnClassName="accent-primary"
          trackColorOffClassName="accent-border-strong"
          thumbColorClassName="accent-surface"
        />
        <Text className="text-xs font-medium text-muted">{inStock ? 'In stock' : 'Sold out'}</Text>
        {edit && (
          <View className="flex-row items-center gap-1">
            <IconButton icon="create-outline" variant="soft" size="sm" label={`Edit ${dish.name}`} onPress={edit} />
            <IconButton icon="trash-outline" variant="soft" size="sm" label={`Delete ${dish.name}`} onPress={remove} />
          </View>
        )}
      </View>
    </View>
  );

  if (!editable) return body();

  return (
    <FormSheet
      title={`Edit ${dish.name}`}
      submitLabel="Save dish"
      schema={dishSchema}
      values={dishFormValues(dish)}
      onSubmit={(values) => api.patch<MenuItem>(`/menu/items/${dish._id}`, values).then((res) => onSaved(res.data))}
      successMessage="Dish saved"
      component={({ open }) => body(open)}
    >
      {(form) => <DishFields form={form} menu={menu} />}
    </FormSheet>
  );
}
