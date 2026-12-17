import { useEffect, useState } from 'react';
import { router, useNavigation, usePreventRemove } from 'expo-router';
import { useWatch } from 'react-hook-form';
import useShow from '@/hooks/useShow';
import type FormComponentProps from '@/types/form_component_props';
import ConfirmPanel from '@/ui/confirm_panel';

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
    <ConfirmPanel
      {...sheet}
      title="Discard this order?"
      message="Your unsaved changes will be lost."
      cancelLabel="Keep editing"
      confirmLabel="Discard"
      confirmTestID="order-discard"
      destructive
      onConfirm={() => {
        setDiscard(true);
        sheet.close();
      }}
    />
  );
}
