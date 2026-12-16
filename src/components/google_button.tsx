import type Me from '@shared/me';
import { useState } from 'react';
import api from '@/config/api';
import authClient from '@/config/auth_api';
import useAuthStore from '@/store/auth_store';
import Button from '@/ui/button';
import toast from '@/utils/toast';

/** The server's refusals, in words. */
const GOOGLE_ERRORS: Record<string, string> = {
  'account not linked': 'This email already has a Restora account that is not confirmed yet. Sign in with your password and confirm your email first, then Google works too.',
  'unable to create user': 'Google has not confirmed this email, so we could not make an account with it. Create an account with your email instead.',
};

/** Use the provider's browser flow when the build has no native OAuth client. */
async function browserSignIn() {
  const { error } = await authClient.signIn.social({ provider: 'google', callbackURL: '/' });
  if (error) return toast.error(error.message || 'Could not start Google sign-in.');
  if (!authClient.getCookie()) return;
  const { data } = await api.get<Me>('/me');
  useAuthStore.getState().setMe(data);
}

async function nativeToken() {
  const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await import('@react-native-google-signin/google-signin');
  try {
    GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim(), iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() });
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return null;
    if (!response.data.idToken) throw new Error('Google did not return an ID token');
    await GoogleSignin.signOut().catch(() => undefined);
    return response.data.idToken;
  } catch (error) {
    if (isErrorWithCode(error) && (error.code === statusCodes.IN_PROGRESS || error.code === statusCodes.SIGN_IN_CANCELLED)) return null;
    throw error;
  }
}

export default function GoogleButton({ native, browser }: { native: boolean; browser: boolean }) {
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (!native) return await browserSignIn();
      const token = await nativeToken().catch(() => undefined);
      if (token === null) return;
      if (!token) {
        if (browser) return await browserSignIn();
        return toast.error('Google sign-in is unavailable on this device. Try your email and password.');
      }
      const { data, error } = await authClient.signIn.social({ provider: 'google', idToken: { token } });
      if (error) return toast.error(GOOGLE_ERRORS[error.message ?? ''] ?? error.message ?? 'Could not sign in with Google. Try again.');
      const me = (data as unknown as { me?: Me })?.me ?? (await api.get<Me>('/me')).data;
      useAuthStore.getState().setMe(me);
    } catch {
      toast.error('Could not sign in with Google. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" size="lg" icon="logo-google" disabled={busy} onPress={signIn}>
      {busy ? 'Signing in…' : 'Continue with Google'}
    </Button>
  );
}
