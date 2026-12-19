import { Link } from 'expo-router';
import { View } from 'react-native';
import PageHeader from '@/components/page_header';
import TabScreen from '@/components/tab_screen';
import Skeleton from '@/ui/skeleton';
import api from '@/config/api';
import useGet from '@/hooks/useGet';
import type FloorTable from '@/types/floor_table';
import IconButton from '@/ui/icon_button';
import getAxiosMessage from '@/utils/get_axios_message';
import toast from '@/utils/toast';
import TablesView from './tables_view';

/** The branch's tables: each table and what it needs now, guest calls on top. Scan a table's QR to take its order. */
export default function TablesPage() {
  // Guests' calls and table orders arrive live (`components/live_updates`); pulling down loads the floor again.
  const { data: all = [], loading, refreshing, update, get } = useGet<FloorTable[]>('/tables/floor');

  const answer = (requestId: string) =>
    api
      .post(`/guest-requests/${requestId}/resolve`)
      .then(() => {
        update((current) => current?.map((table) => ({ ...table, requests: table.requests.filter((request) => request._id !== requestId) })));
        toast.success('Call answered');
      })
      .catch((err) => toast.error(getAxiosMessage(err)));

  const header = (
    <PageHeader title="Tables">
      <Link href="/tables/scan" asChild>
        <IconButton icon="qr-code-outline" variant="soft" label="Scan a table's QR code" />
      </Link>
    </PageHeader>
  );

  return (
    <TabScreen>
      {loading ? (
        <View className="flex-1 gap-3 px-4">
          {header}
          <View className="flex-row gap-2">
            <Skeleton className="h-9 w-16 rounded-pill" />
            <Skeleton className="h-9 w-24 rounded-pill" />
            <Skeleton className="h-9 w-16 rounded-pill" />
            <Skeleton className="h-9 w-24 rounded-pill" />
          </View>
          <View className="flex-row flex-wrap gap-2.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tile) => (
              <View
                key={tile}
                className="min-h-22 flex-1 basis-[100px] gap-1.5 rounded-card border border-border bg-surface p-2.5">
                <Skeleton className="h-5 w-10" />
                <Skeleton className="h-3.5 w-14" />
              </View>
            ))}
          </View>
        </View>
      ) : (
        <TablesView header={header} all={all} refreshing={Boolean(refreshing)} onRefresh={() => get()} onAnswer={answer} />
      )}
    </TabScreen>
  );
}
