import type ConfirmOptions from '@/types/confirm_options';

export default interface ConfirmRequest extends ConfirmOptions {
  id: number;
  context: string;
  resolve: (confirmed: boolean) => void;
}
