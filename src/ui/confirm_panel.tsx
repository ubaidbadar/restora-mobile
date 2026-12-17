import { Text, View } from 'react-native';
import type ConfirmOptions from '@/types/confirm_options';
import type OverlayProps from '@/types/overlay_props';
import Button from './button';
import SheetPanel from './sheet_panel';

interface ConfirmPanelProps extends OverlayProps, ConfirmOptions {
  onConfirm: () => void;
  confirmTestID?: string;
  disabled?: boolean;
}

/** Shared by imperative confirmations and the order leave guard, using the app's existing sheet and button styles. */
export default function ConfirmPanel({
  title, message, confirmLabel, cancelLabel = 'Keep', destructive = false,
  onConfirm, confirmTestID = 'confirm-accept', disabled = false, ...overlay
}: ConfirmPanelProps) {
  const inactive = disabled || overlay.state !== 'active';

  return (
    <SheetPanel {...overlay} title={title} multilineTitle>
      <View className="gap-4">
        {message && <Text className="text-base text-body">{message}</Text>}
        <Button testID="confirm-cancel" variant="outline" size="lg" disabled={inactive} onPress={overlay.close}>
          {cancelLabel}
        </Button>
        <Button testID={confirmTestID} variant={destructive ? 'destructive' : 'primary'} size="lg" disabled={inactive} onPress={onConfirm}>
          {confirmLabel}
        </Button>
      </View>
    </SheetPanel>
  );
}
