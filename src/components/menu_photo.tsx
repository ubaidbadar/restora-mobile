import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import API_URL from '@/constants/api_url';
import type MenuItem from '@/types/menu_item';
import Icon from '@/ui/icon';

/** Keep the same footprint while photos load, including in offline orders. */
export default function MenuPhoto({ item, tile = false, compact = false }: { item: MenuItem; tile?: boolean; compact?: boolean }) {
  const [failed, setFailed] = useState<string[]>([]);
  const small = item.photoSizes?.sm;
  const source = small && !failed.includes(small) ? small : item.photo;
  const uri = source?.startsWith('/uploads/') ? API_URL + source : source;
  return (
    <View className={`shrink-0 items-center justify-center overflow-hidden rounded-small bg-sunken ${tile ? 'h-20 w-full' : compact ? 'size-11' : 'size-14'}`}>
      {source && uri && !failed.includes(source) ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={uri}
          accessible={false}
          onError={() => setFailed((previous) => [...previous, source])}
        />
      ) : (
        <Icon name="restaurant-outline" size={compact ? 18 : 22} />
      )}
    </View>
  );
}
