import { View } from 'react-native';
import SkeletonList from '@/components/skeleton_list';
import SearchField from '@/ui/search_field';
import Skeleton from '@/ui/skeleton';

/**
 * The menu while it loads, in the shape of the tab that is open: dishes and deals keep their search bar (dishes keep
 * the category chips row too) over separate cards; categories and add-ons are one joined list, as they are for real.
 */
export default function MenuSkeleton({ tab }: { tab: string }) {
  if (tab === 'categories' || tab === 'addons') return <SkeletonList />;

  return (
    <View className="gap-2">
      <SearchField accessibilityLabel={tab === 'deals' ? 'Search deals' : 'Search dishes'} placeholder={tab === 'deals' ? 'Search deals' : 'Search dishes'} editable={false} />
      {tab === 'dishes' && (
        <View className="flex-row gap-2">
          <Skeleton className="h-9 w-16 rounded-pill" />
          <Skeleton className="h-9 w-24 rounded-pill" />
          <Skeleton className="h-9 w-20 rounded-pill" />
          <Skeleton className="h-9 w-24 rounded-pill" />
        </View>
      )}
      <SkeletonList cards />
    </View>
  );
}
