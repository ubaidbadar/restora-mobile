import { useEffect, useEffectEvent, useState } from 'react';
import { Keyboard } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type FormComponentProps from '@/types/form_component_props';
import Button from '@/ui/button';
import toast from '@/utils/toast';
import passwordManager from './password_manager';

interface Props extends Pick<FormComponentProps, 'setValue' | 'watch' | 'loading'> {
  onPicked: () => void;
}

/** Offer local credentials once. A dismissed sheet never blocks manual entry. */
export default function SavedPassword({ setValue, watch, loading, onPicked }: Props) {
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState(false);
  const [focus] = useState(() => () => {
    setActive(true);
    return () => setActive(false);
  });
  useFocusEffect(focus);
  const [offered, setOffered] = useState(false);

  const pick = async (immediate: boolean) => {
    if (!passwordManager || pending || loading) return;
    const emailBefore = watch('email');
    const passwordBefore = watch('password');
    if (immediate && (emailBefore || passwordBefore)) return;
    setPending(true);
    try {
      const selected = await passwordManager.pick(immediate);
      if (!selected) return;
      if (!selected.email || !selected.password) {
        if (!immediate) toast.info('No saved password found for Restora.');
        return;
      }
      if (watch('email') !== emailBefore || watch('password') !== passwordBefore) return;
      Keyboard.dismiss();
      setValue('email', selected.email, { shouldValidate: true });
      setValue('password', selected.password, { shouldValidate: true });
      onPicked();
    } catch {
      if (!immediate) toast.info('Password manager unavailable. Enter your email and password.');
    } finally {
      setPending(false);
    }
  };

  const offer = useEffectEvent(() => void pick(true));
  useEffect(() => {
    if (!active || offered) return;
    setOffered(true);
    offer();
  }, [active, offered]);

  return (
    <Button variant="primaryLink" size="sm" disabled={pending || loading} onPress={() => void pick(false)}>
      Saved passwords
    </Button>
  );
}
