/** Only show native Google sign-in on a build that can request an ID token accepted by Restora's server. */
export default function googleNativeAvailable(platform: string, standalone: boolean, webClientId: string | undefined, iosClientId: string | undefined, providers: string[] | undefined) {
  return standalone && (platform === 'android' || platform === 'ios') &&
    Boolean(webClientId?.trim()) &&
    (platform !== 'ios' || Boolean(iosClientId?.trim())) &&
    Boolean(providers?.includes('google'));
}
