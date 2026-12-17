import useConfirmStore from '@/store/confirm_store';
import type ConfirmOptions from '@/types/confirm_options';

/** Restora's themed confirmation sheet. True only after the user confirms and the sheet closes. */
export default function confirm(options: ConfirmOptions) {
  return new Promise<boolean>((resolve) => useConfirmStore.getState().open(options, resolve));
}
