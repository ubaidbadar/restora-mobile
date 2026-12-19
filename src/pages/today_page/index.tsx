import { useLocalSearchParams } from 'expo-router';
import can from '@shared/can';
import { RefreshControl, ScrollView, View } from 'react-native';
import useGet from '@/hooks/useGet';
import useAuthStore from '@/store/auth_store';
import type DashboardAnswer from '@/types/dashboard_answer';
import DashboardFilter from './dashboard_filter';
import Skeleton from '@/ui/skeleton';
import Chips from '@/ui/chips';
import dayPresets from '@/utils/day_presets';
import dayKey from '@/utils/day_key';
import formatDayRange from '@/utils/format_day_range';
import LoadFailed from '@/components/load_failed';
import PageHeader from '@/components/page_header';
import TabScreen from '@/components/tab_screen';
import TodayNumbers from './today_numbers';


/** The picked days' numbers (today at first) for the working branch or, for people allowed to, all branches; and customers who need a nudge. */
export default function TodayPage() {
  const { from, to, scope } = useLocalSearchParams<{ from?: string; to?: string; scope?: string }>();
  const workplace = useAuthStore(state => state.me?.workplace);
  const branchScope = scope === 'all' && can(workplace, 'reports:view_all_branches') ? 'all' : 'branch';
  const today = dayKey();
  const range = from && to && to <= today && from <= to && Date.parse(to) - Date.parse(from) <= 365 * 86400000
    ? { from, to } : { from: today, to: today };
  return <Dashboard key={range.from + range.to + branchScope} initial={{ ...range, scope: branchScope }} />;
}

function Dashboard({ initial }: { initial: { from: string; to: string; scope: string } }) {
  const { data, loading, refreshing, options, get, error } = useGet<DashboardAnswer>('/dashboard', { params: initial });
  const workplace = useAuthStore.getState().me?.workplace;
  const { scope, from, to }: { scope: string; from: string; to: string } = options.params;
  const isToday = from === to && to === dayKey();
  const presets = dayPresets();
  const selectedDay = presets.find((preset) => preset.from === from && preset.to === to)?.value ?? 'pick';
  // One branch: "All branches" would show the same numbers. Someone not at every branch may not see them all, so they keep the choice.
  const manyBranches = Boolean(workplace && (workplace.branches.length > 1 || !workplace.allBranches));

  return (
    <TabScreen>
      <ScrollView
        className="flex-1 bg-canvas"
        contentContainerClassName="gap-4 px-4 pb-32"
        refreshControl={<RefreshControl refreshing={Boolean(refreshing) && !loading} onRefresh={() => get()} />}
      >
        <PageHeader
          title={isToday ? 'Today' : 'Dashboard'}
          subtitle={`${formatDayRange(from, to)} · ${scope === 'all' ? 'All branches' : (workplace?.branch?.name ?? 'No branch open')}`}
        >
          <DashboardFilter from={from} to={to} scope={scope}
            allowedAll={manyBranches && can(workplace, 'reports:view_all_branches')}
            apply={(params) => get({ params })} />
        </PageHeader>
        <Chips className="-mx-4" options={presets} value={selectedDay} onChange={(value) => {
          const preset = presets.find((entry) => entry.value === value);
          if (preset) get({ params: { from: preset.from, to: preset.to } });
        }} />
      {error ? <LoadFailed what="the dashboard" onRetry={() => get()} /> : data && !loading ? (
        <TodayNumbers data={data} scope={scope} isToday={isToday} />
      ) : (
        <View accessibilityLabel="Loading the numbers" className="gap-4">
          <View className="gap-4 rounded-card border border-border bg-surface p-4">
            <Skeleton className="h-5 w-32" />
            {[0, 1].map((row) => (
              <View key={row} className="flex-row gap-3">
                {[0, 1].map((cell) => (
                  <View key={cell} className="flex-1 gap-2">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-7 w-1/2" />
                  </View>
                ))}
              </View>
            ))}
          </View>
          <View className="gap-3 rounded-card border border-border bg-surface p-4">
            <Skeleton className="h-5 w-36" />
            {[0, 1, 2, 3].map((row) => (
              <View key={row} className="flex-row items-center justify-between gap-3">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-4 w-12" />
              </View>
            ))}
          </View>
          <View className="gap-3 rounded-card border border-border bg-surface p-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-2.5 w-full rounded-pill" />
            {[0, 1, 2].map((row) => (
              <View key={row} className="flex-row items-center justify-between gap-3">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-16" />
              </View>
            ))}
          </View>
        </View>
      )}
      </ScrollView>
    </TabScreen>
  );
}
