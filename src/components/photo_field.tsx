import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useWatch } from 'react-hook-form';
import { Text, View } from 'react-native';
import API_URL from '@/constants/api_url';
import type FormComponentProps from '@/types/form_component_props';
import Button from '@/ui/button';
import Icon from '@/ui/icon';
import toast from '@/utils/toast';

/** The server takes images of up to 5 MB. */
const MAX_BYTES = 5 * 1024 * 1024;

/** Logos and menu photos share one picker. A missing menu photo is cleared explicitly with null. */
export default function PhotoField({ control, setValue, name }: Pick<FormComponentProps, 'control' | 'setValue'> & { name: 'logo' | 'photo' }) {
  const photo: string | null | undefined = useWatch({ control, name });
  const uri = photo?.startsWith('/uploads/') ? API_URL + photo : photo;
  const logo = name === 'logo';

  const pick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images', allowsEditing: true, aspect: [1, 1], quality: 0.7, base64: true });
      if (result.canceled) return;
      const base64 = result.assets[0]?.base64;
      if (!base64) return toast.error('Could not read this photo. Pick another one.');
      if (base64.length * 0.75 > MAX_BYTES) return toast.error('This image is too big. Pick a smaller one.');
      setValue(name, `data:image/jpeg;base64,${base64}`, { shouldDirty: true });
    } catch {
      toast.error('Could not open this photo. Please try again.');
    }
  };

  return (
    <View className="flex-row items-center gap-4">
      <View className="size-20 items-center justify-center overflow-hidden rounded-card border border-border bg-sunken">
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel={logo ? 'Restaurant logo' : 'Menu photo'} />
        ) : (
          <Icon name={logo ? 'storefront-outline' : 'restaurant-outline'} size={28} className="accent-muted" />
        )}
      </View>
      <View className="flex-1 gap-2">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="outline" icon="image-outline" onPress={() => void pick()}>
            {`${photo ? 'Change' : 'Upload'} ${name}`}
          </Button>
          {photo && (
            <Button variant="ghost" icon="trash-outline" onPress={() => setValue(name, logo ? undefined : null, { shouldDirty: true })}>
              Remove
            </Button>
          )}
        </View>
        {logo && <Text className="text-xs text-muted">Optional. Shown on receipts and in the app.</Text>}
      </View>
    </View>
  );
}
