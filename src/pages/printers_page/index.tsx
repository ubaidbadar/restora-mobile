import openExternal from '@/utils/open_external';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import SkeletonList from '@/components/skeleton_list';
import AGENT_DOWNLOAD_URL from '@/constants/agent_download_url';
import RequirePermission from '@/hoc/require_permission';
import useGet from '@/hooks/useGet';
import type Menu from '@/types/menu';
import type PrintAgent from '@/types/print_agent';
import Button from '@/ui/button';
import PhonePrinter from './phone_printer';
import AgentRow from './agent_row';

/** This device and the branch’s Windows printers. */
export default function PrintersPage() {
  return (
    <RequirePermission permission="devices:manage">
      <PrintersScreen />
    </RequirePermission>
  );
}

function PrintersScreen() {
  // Only the category names are needed (to pick what a kitchen printer prints); the answer is shared with the Menu page.
  const { data: menu } = useGet<Menu>('/menu');
  const { data: agents = [], loading, refreshing, get, update } = useGet<PrintAgent[]>('/print-agents');
  const replace = (saved: PrintAgent) => update((current) => current?.map((item) => (item._id === saved._id ? saved : item)));

  return (
    <>
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="gap-4 px-4 pt-2 pb-32" refreshControl={<RefreshControl refreshing={Boolean(refreshing) && !loading} onRefresh={() => get()} />}>
        <PhonePrinter />
        <View className="gap-2 rounded-card border border-border bg-surface p-4">
          <Text accessibilityRole="header" className="text-heading font-semibold text-ink">
            Restora POS for Windows
          </Text>
          <Text className="text-sm text-body">1. Install Restora POS on the PC the printers are connected to.</Text>
          <Text className="text-sm text-body">2. Sign in on Windows and select this branch.</Text>
          <Text className="text-sm text-body">3. Open Settings → Printers on Windows, then pull down here to refresh.</Text>
          <Text className="text-sm text-muted">Print buttons in this app then send slips and receipts to those printers.</Text>
          <Button variant="outline" size="sm" icon="open-outline" className="mt-1 self-start" onPress={() => void openExternal(AGENT_DOWNLOAD_URL)}>
            Open Microsoft Store
          </Button>
        </View>
        {loading && <SkeletonList rows={2} />}
        {!loading && !agents.length && <Text className="text-sm text-muted">No PC added yet.</Text>}
        {agents.map((agent) => (
          <AgentRow
            key={agent._id}
            agent={agent}
            categories={menu?.categories ?? []}
            onSaved={replace}
            onRemoved={(id) => update((current) => current?.filter((item) => item._id !== id))}
            onRefresh={() => get()}
          />
        ))}
      </ScrollView>
    </>
  );
}
