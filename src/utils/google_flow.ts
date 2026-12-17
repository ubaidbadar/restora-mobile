/** Choose once, before opening an account picker. Never chain interactive attempts. */
export default function googleFlow(platform: string, native: boolean, browser: boolean) {
  if (browser && (platform === 'android' || !native)) return 'browser';
  return native ? 'native' : null;
}
