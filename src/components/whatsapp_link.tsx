import openExternal from '@/utils/open_external';
import Button from '@/ui/button';
import waLink from '@/utils/wa_link';

interface WhatsAppLinkProps {
  phone: string;
  /** Typed in the chat, ready to send. */
  message?: string;
  children: string;
  onOpen?: () => void;
}

/** Opens WhatsApp with the message already typed. */
export default function WhatsAppLink({ phone, message, children, onOpen }: WhatsAppLinkProps) {
  return (
    <Button
      variant="whatsapp"
      size="lg"
      icon="logo-whatsapp"
      onPress={() => {
        onOpen?.();
        void openExternal(waLink(phone, message));
      }}
    >
      {children}
    </Button>
  );
}
