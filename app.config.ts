import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json is the app's config. Google sign-in's native module needs the iOS client's URL scheme at build time, so it is
// added only when EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is set (otherwise Google sign-in is unavailable on iOS).
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
// Expo's project ID is configured in app.json (extra.eas.projectId).
// Android Firebase google-services.json can be added at build time through GOOGLE_SERVICES_JSON.
const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;

const runtime = process.env.RESTORA_ANDROID_RUNTIME;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  android: {
    ...config.android,
    ...(googleServicesFile ? { googleServicesFile } : {}),
    ...(runtime ? { runtimeVersion: runtime } : {}),
  },
  // Local and emulator builds must never download a published internal update.
  updates: runtime ? {
    url: 'https://u.expo.dev/' + config.extra?.eas.projectId,
    requestHeaders: { 'expo-channel-name': 'internal' },
    checkAutomatically: runtime.startsWith('qa-') ? 'NEVER' : 'ON_LOAD',
    fallbackToCacheTimeout: 0,
    enableBsdiffPatchSupport: true,
  } : { enabled: false },
  plugins: [
    ...(config.plugins ?? []),
    ...(iosClientId ? [['@react-native-google-signin/google-signin', { iosUrlScheme: `com.googleusercontent.apps.${iosClientId.replace('.apps.googleusercontent.com', '')}` }] as [string, object]] : []),
  ],
});
