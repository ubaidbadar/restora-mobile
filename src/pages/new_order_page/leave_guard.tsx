import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useNavigation, usePreventRemove } from 'expo-router';
import { useWatch } from 'react-hook-form';
import useShow from '@/hooks/useShow';
import type FormComponentProps from '@/types/form_component_props';
import Button from '@/ui/button';
import SheetPanel from '@/ui/sheet_panel';

/** Keep the first blocked action until the user decides. Only replay it once the guard is off. */
export default function LeaveGuard({ control, message }: Pick<FormComponentProps, 'control' | 'message'>) {
  const count = (useWatch({ control, name: 'items' }) ?? []).length;
  const navigation = useNavigation();
  const sheet = useShow();
  const [pending, setPending] = useState<{ leave: () => void }>();
  const [discard, setDiscard] = useState(false);
  const saved = message === '';

  usePreventRemove(count > 0 && !saved && !discard, ({ data }) => {
    if (sheet.state) return;
    setPending({ leave: () => navigation.dispatch(data.action) });
    sheet.open();
  });

  // Wait for React Navigation to remove its listener and for the order or confirmation sheet to close.
  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => router.canGoBack() ? router.back() : router.replace('/'), 450);
      return () => clearTimeout(timer);
    }
    if (discard && !sheet.state && pending) pending.leave();
  }, [saved, discard, sheet.state, pending]);

  if (!sheet.state || saved) return null;
  return (
    <SheetPanel {...sheet} title="Discard this order?">
      <View className="gap-4">
        <Text className="text-base text-body">Your unsaved changes will be lost.</Text>
        <Button variant="outline" onPress={sheet.close}>Keep editing</Button>
        <Button
          testID="order-discard"
          variant="destructive"
          disabled={sheet.state !== 'active'}
          onPress={() => {
            setDiscard(true);
            sheet.close();
          }}
        >
          Discard
        </Button>
      </View>
    </SheetPanel>
  );
}
