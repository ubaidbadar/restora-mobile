import { useColorScheme } from 'react-native';
import { router, Stack } from 'expo-router';
import { useCSSVariable } from 'uniwind';
import IconButton from '@/ui/icon_button';
import TAB_STACK_OPTIONS from '@/constants/tab_stack_options';

export default function MoreLayout() {
  const canvas = useCSSVariable('--color-canvas') as string;
  return (
    <Stack screenOptions={{
      ...TAB_STACK_OPTIONS,
      statusBarStyle: useColorScheme() === 'dark' ? 'light' : 'dark',
      headerStyle: { backgroundColor: canvas },
      headerTitleStyle: { fontFamily: 'InstrumentSans-Bold', fontSize: 28 },
      headerLeft: () => <IconButton icon="chevron-back" label="Back" size="sm" className="-ms-2" onPress={() => router.canGoBack() ? router.back() : router.navigate('/more')} />,
    }}>
      <Stack.Screen name="index" options={{ title: 'More', headerShown: false }} />
      <Stack.Screen name="menu" options={{ title: 'Menu' }} />
      <Stack.Screen name="reservations" options={{ title: 'Reservations' }} />
      <Stack.Screen name="staff" options={{ title: 'Staff' }} />
      <Stack.Screen name="printers" options={{ title: 'Printers' }} />
    </Stack>
  );
}
