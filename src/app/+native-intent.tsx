import restoraLink from '@/utils/restora_link';

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (__DEV__ && /^exps?:/.test(path)) return path;
  return restoraLink(path);
}
