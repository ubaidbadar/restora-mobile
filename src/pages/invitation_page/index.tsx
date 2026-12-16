import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import type Me from '@shared/me';
import AuthCard from '@/components/auth_card';
import api from '@/config/api';
import useAuthStore from '@/store/auth_store';
import type InvitationLookup from '@/types/invitation_lookup';
import Button from '@/ui/button';
import toast from '@/utils/toast';

type State = { invite?: InvitationLookup; failed?: boolean; busy?: boolean };

export default function InvitationPage() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const me = useAuthStore((state) => state.me);
  const [{ invite, failed, busy }, setState] = useState<State>({});
  useEffect(() => {
    if (typeof token !== 'string' || !/^[a-zA-Z0-9_-]{8,256}$/.test(token)) {
      setState({ failed: true });
      return;
    }
    // Never write invitation tokens or lookup results to the shared offline cache.
    const controller = new AbortController();
    setState({});
    api.get<InvitationLookup>('/invitations/lookup/' + token, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setState({ invite: data }); })
      .catch(() => { if (!controller.signal.aborted) setState({ failed: true }); });
    return () => controller.abort();
  }, [token]);

  const authenticate = (path: '/sign_in' | '/sign_up') => {
    useAuthStore.setState({ pendingLink: { path: '/invitation', params: { token }, expires: Date.now() + 600000 } });
    router.replace(path);
  };
  const join = async () => {
    if (busy || invite?.status !== 'pending' || me?.mode !== 'web') return;
    setState({ invite, busy: true });
    try {
      const { data } = await api.post<{ me: Me }>('/invitations/accept/' + token);
      useAuthStore.getState().setMe(data.me);
      router.replace('/');
      toast.success('Joined ' + invite.restaurant.name);
    } catch {
      setState({ invite });
      toast.error('Could not join. Check the invited account and try again.');
    }
  };

  return (
    <AuthCard
      title={invite ? invite.restaurant.name : failed ? 'Invitation unavailable' : 'Opening your invitation'}
      subtitle={invite ? 'Invited as ' + invite.roleNames.join(', ') + ' · ' + invite.contact : failed ? 'Check the link or request another invitation.' : 'Checking the link…'}
      footer={<Button variant="primaryLink" onPress={() => router.replace('/')}>Back to Restora</Button>}
    >
      {invite && (invite.status !== 'pending' ? (
        <Text className="text-base text-body">This invitation is {invite.status}.</Text>
      ) : !me ? (
        <>
          <Button onPress={() => authenticate('/sign_in')}>Sign in to join</Button>
          <Button variant="outline" onPress={() => authenticate('/sign_up')}>Create an account</Button>
        </>
      ) : me.mode === 'web' ? (
        <>
          <Text className="text-base text-body">Signed in as {me.user.email}</Text>
          <Button disabled={busy} onPress={join}>{busy ? 'Joining…' : 'Join restaurant'}</Button>
        </>
      ) : <Text className="text-base text-body">Sign in with your own account to accept this invitation.</Text>)}
    </AuthCard>
  );
}
