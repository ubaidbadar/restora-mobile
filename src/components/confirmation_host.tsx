import { useEffect } from 'react';
import useShow from '@/hooks/useShow';
import useConfirmStore from '@/store/confirm_store';
import type ConfirmRequest from '@/types/confirm_request';
import ConfirmPanel from '@/ui/confirm_panel';

function Confirmation({ request }: { request: ConfirmRequest }) {
  const decision = useConfirmStore((state) => state.decision);
  const sheet = useShow(true);
  const { state, close } = sheet;

  useEffect(() => {
    if (decision === undefined) return;
    if (state === 'active') close();
    // At this point React has removed the modal, so the caller can navigate or open another sheet.
    if (state === '') useConfirmStore.getState().complete(request);
  }, [decision, state, close, request]);

  if (!state) return null;
  return (
    <ConfirmPanel
      {...sheet}
      title={request.title}
      message={request.message}
      confirmLabel={request.confirmLabel}
      cancelLabel={request.cancelLabel}
      destructive={request.destructive}
      disabled={decision !== undefined}
      close={() => useConfirmStore.getState().decide(request, false)}
      onConfirm={() => useConfirmStore.getState().decide(request, true)}
    />
  );
}

/** Render imperative confirmations inside the root theme, exactly once for the entire app. */
export default function ConfirmationHost() {
  const request = useConfirmStore((state) => state.request);
  return request ? <Confirmation key={request.id} request={request} /> : null;
}
