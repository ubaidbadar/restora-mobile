import { View } from 'react-native';
import Skeleton from '@/ui/skeleton';

/**
 * Rows in the shape of a list that is still loading. `cards` matches separate dish cards (photo, name/price/category
 * lines, stock toggle on the right); the default matches one joined card list.
 */
export default function SkeletonList({ rows = 6, cards = false }: { rows?: number; cards?: boolean }) {
  if (cards)
    return (
      <View accessibilityLabel="Loading" className="gap-2">
        {Array.from({ length: rows }, (_, index) => (
          <View key={index} className="min-h-18 flex-row items-center gap-3 rounded-card border border-border bg-surface px-3 py-2.5">
            <Skeleton className="size-14 shrink-0 rounded-small" />
            <View className="flex-1 gap-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3.5 w-3/5" />
              <Skeleton className="h-3.5 w-1/3" />
            </View>
            <View className="items-center gap-1.5">
              <Skeleton className="h-7 w-12 rounded-pill" />
              <Skeleton className="h-3 w-10" />
              <View className="flex-row items-center gap-1">
                <Skeleton className="size-9 rounded-control" />
                <Skeleton className="size-9 rounded-control" />
              </View>
            </View>
          </View>
        ))}
      </View>
    );

  return (
    <View accessibilityLabel="Loading" className="gap-px overflow-hidden rounded-card border border-border bg-border">
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} className="flex-row items-center gap-3 bg-surface px-4 py-3.5">
          <Skeleton className="size-10 rounded-pill" />
          <View className="flex-1 gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </View>
        </View>
      ))}
    </View>
  );
}
