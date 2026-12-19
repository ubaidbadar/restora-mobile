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

interface DishRowProps {
  dish: MenuItem;
  menu: Menu;
  onSaved: (dish: MenuItem) => void;
  onDeleted: () => void;
}

/**
 * One dish: name, category, price, sizes and add-ons. The switch says whether it is in stock at this branch (it moves
 * once the server has saved it). Edit and delete are icon buttons on the right; tapping the dish edits it too.
 */
export default function DishRow({ dish, menu, onSaved, onDeleted }: DishRowProps) {
  const workplace = useAuthStore((state) => state.me?.workplace);
  const branch = workplace?.branch?.name ?? 'this branch';
  const category = menu.categories.find((entry) => entry._id === dish.categoryId)?.name;
  const groups = menu.addonGroups.filter((group) => dish.addonGroupIds.includes(group._id)).map((group) => group.name);
  const details = [category, dish.sizes.length > 1 ? dish.sizes.map((size) => size.name).join(' / ') : '', groups.length ? `+${groups.join(', ')}` : ''].filter(Boolean).join(' · ');

  const setInStock = (inStock: boolean) =>
    api
      .patch<MenuItem>(`/menu/items/${dish._id}/stock`, { soldOut: !inStock })
      .then((res) => {
        onSaved(res.data);
        toast.success(inStock ? `${dish.name} is back in ${branch}` : `${dish.name} marked sold out in ${branch}`);
      })
      .catch((error) => toast.error(getAxiosMessage(error)));

  const remove = async () => {
    const ok = await confirm({
      title: `Delete ${dish.name}?`,
      message: 'It leaves the menu of every branch for good. Past orders keep its name and price. To take it off only here, mark it sold out instead.',
      confirmLabel: 'Delete dish',
      destructive: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/menu/items/${dish._id}`);
      toast.success(`${dish.name} deleted`);
      onDeleted();
    } catch (error) {
      toast.error(getAxiosMessage(error));
    }
  };

  const body = (edit?: () => void) => (
    <View className="flex-row items-center gap-3 rounded-card border border-border bg-surface px-4 py-3">
      <Pressable disabled={!edit} accessibilityRole={edit ? 'button' : undefined} accessibilityLabel={edit ? `Edit ${dish.name}` : undefined} onPress={edit} className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-60">
        <MenuPhoto item={dish} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row flex-wrap items-center gap-1.5">
            <Text numberOfLines={2} className="shrink text-base font-semibold text-ink">
              {dish.name}
            </Text>
            {dish.hidden && <Badge>Hidden</Badge>}
            {dish.soldOut && !dish.hidden && <Badge variant="danger">Sold out here</Badge>}
          </View>
          <Text className="text-sm font-semibold text-body">{priceRange(dish.sizes)}</Text>
          {details !== '' && (
            <Text numberOfLines={2} className="text-sm text-muted">
              {details}
            </Text>
          )}
        </View>
      </Pressable>
      <View className="items-center gap-1">
        {!dish.hidden && can(workplace, 'menu:stock') && (
          <>
            <Switch accessibilityLabel={`${dish.name} in stock at ${branch}`} value={!dish.soldOut} onValueChange={(value) => void setInStock(value)} trackColorOnClassName="accent-primary" trackColorOffClassName="accent-border-strong" thumbColorClassName="accent-surface" />
            <Text className="text-xs text-muted">{dish.soldOut ? 'Sold out' : 'In stock'}</Text>
          </>
        )}
        {edit && (
          <View className="flex-row items-center gap-1">
            <IconButton icon="create-outline" variant="soft" size="sm" label={`Edit ${dish.name}`} onPress={edit} />
            <IconButton icon="trash-outline" variant="soft" size="sm" label={`Delete ${dish.name}`} onPress={() => void remove()} />
          </View>
        )}
      </View>
    </View>
  );

  if (!can(workplace, 'menu:update')) return body();

  return (
    <FormSheet
      title="Edit dish"
      schema={dishSchema}
      defaultValues={dishFormValues(dish)}
      onSave={(values) => api.patch<MenuItem>(`/menu/items/${dish._id}`, values).then((res) => onSaved(res.data))}
      fields={(form) => <DishFields menu={menu} {...form} />}
      component={({ open: edit }) => body(edit)}
    />
  );
}
