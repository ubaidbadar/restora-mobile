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

type Props = { dish: MenuItem; menu: Menu; category: string; groups: string; onSaved: () => void };

/**
 * One dish: photo, name, its price, category and the sizes or add-on groups it has, and the stock switch for this
 * branch. Edit and delete are icon buttons on the right (tapping the dish edits it too); a hidden dish has no stock
 * switch until it is back on the menu.
 */
export default function DishRow({ dish, menu, category, groups, onSaved }: Props) {
  const workplace = useAuthStore((state) => state.workplace);
  const role = useAuthStore((state) => state.user?.role);
  const branch = workplace?.name ?? 'this branch';
  const soldOut = dish.soldOutIn.includes(workplace?._id ?? '');
  const details = [priceRange(dish.sizes), category, groups].filter(Boolean).join(' · ');

  const setInStock = (inStock: boolean) =>
    api
      .patch(`/menu/items/${dish._id}/stock`, { branchId: workplace?._id, soldOut: !inStock })
      .then(() => {
        toast.success(inStock ? `${dish.name} is back in ${branch}` : `${dish.name} marked sold out in ${branch}`);
        onSaved();
      })
      .catch((error) => toast.error(getAxiosMessage(error)));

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
            toast.success(`${dish.name} deleted`);
            onSaved();
          })
          .catch((error) => toast.error(getAxiosMessage(error))),
    });

  const body = (edit?: () => void) => (
    <View className="flex-row items-center gap-3 rounded-card border border-border bg-surface px-4 py-3">
      <Pressable accessibilityRole="button" accessibilityLabel={edit ? `Edit ${dish.name}` : dish.name} onPress={edit} disabled={!edit} className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-60">
        <MenuPhoto item={dish} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text numberOfLines={2} className="text-base font-semibold text-ink">
            {dish.name}
          </Text>
          <Text numberOfLines={2} className="text-sm text-muted">
            {details}
          </Text>
          <View className="flex-row flex-wrap gap-1">
            {dish.hidden && <Badge label="Hidden" tone="neutral" />}
            {!dish.hidden && soldOut && <Badge label="Sold out" tone="danger" />}
          </View>
        </View>
      </Pressable>
      <View className="items-center gap-1">
        {!dish.hidden && can(role, 'menu:stock') && (
          <>
            <Switch value={!soldOut} onValueChange={setInStock} accessibilityLabel={`In stock at ${branch}`} trackColorOnClassName="accent-primary" trackColorOffClassName="accent-border-strong" thumbColorClassName="accent-surface" />
            <Text className="text-xs font-medium text-muted">In stock</Text>
          </>
        )}
        {edit && (
          <View className="flex-row items-center gap-1">
            <IconButton icon="create-outline" variant="soft" size="sm" label={`Edit ${dish.name}`} onPress={edit} />
            <IconButton icon="trash-outline" variant="soft" size="sm" label={`Delete ${dish.name}`} onPress={remove} />
          </View>
        )}
      </View>
    </View>
  );

  if (!can(role, 'menu:update')) return body();

  return (
    <FormSheet
      title="Edit dish"
      schema={dishSchema}
      defaultValues={dishFormValues(dish)}
      onSave={(values) => api.patch(`/menu/items/${dish._id}`, values)}
      success="Dish saved"
      onSaved={onSaved}
      fields={(form) => <DishFields form={form} menu={menu} />}
      component={({ open: edit }) => body(edit)}
    />
  );
}
