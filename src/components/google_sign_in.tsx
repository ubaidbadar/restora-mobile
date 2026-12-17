import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform, Text, View } from 'react-native';
import useGet from '@/hooks/useGet';
import googleFlow from '@/utils/google_flow';
import GoogleButton from './google_button';

/** Google's native sign-in needs the web client, on iPhone the iOS client too, and a build that has it inside (not Expo Go). */
const standalone = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const nativeReady = Boolean(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim()) &&
  (Platform.OS !== 'ios' || Boolean(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim()));

/** "Continue with Google" above the email form, on sign in and create account. Shown only when the server has Google set up. */
export default function GoogleSignIn() {
  const { data } = useGet<{ app: string[]; web: string[] }>('/public/sign-in-providers', { active: !standalone });
  const native = nativeReady && Boolean(data?.app?.includes('google'));
  const browser = Boolean(data?.web?.includes('google'));
  const flow = googleFlow(Platform.OS, native, browser);
  if (!standalone || !flow) return null;

  return (
    <View className="gap-4">
      <GoogleButton flow={flow} />
      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-border" />
        <Text className="text-sm text-muted">or</Text>
        <View className="h-px flex-1 bg-border" />
      </View>
    </View>
  );
}
