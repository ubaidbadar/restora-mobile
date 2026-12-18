import type { ComponentProps } from 'react';
import { router } from 'expo-router';
import AuthForm from '@/components/auth_form';
import authClient from '@/config/auth_api';
import Input from '@/ui/input';
import PasswordInput from '@/ui/password_input';
import fieldError from '@/utils/field_error';
import toast from '@/utils/toast';
import codeSchema from './code_schema';

type CardProps = Pick<ComponentProps<typeof AuthForm>, 'title' | 'subtitle' | 'footer' | 'intro'>;

/** The emailed code and the new password; then they sign in with it. */
export default function CodeForm({ email, token, ...card }: CardProps & { email: string; token?: string }) {
  return (
    <AuthForm
      {...card}
      schema={token ? codeSchema.pick({ password: true }) : codeSchema}
      submitLabel="Save new password"
      busyLabel="Saving…"
      onSubmit={async ({ data, onSuccess, onError }) => {
        const { error } = token
          ? await authClient.resetPassword({ token, newPassword: data.password })
          : await authClient.emailOtp.resetPassword({ email, otp: data.code, password: data.password });
        if (error) return onError(error.message ?? 'Could not change the password. Try again.');
        onSuccess('');
        toast.success('Password changed. Sign in with the new one.');
        router.replace('/sign_in');
      }}
      fields={({ register, errors, setFocus, onSubmit }) => (
        <>
          {!token && <Input
            label="Code"
            submitBehavior="submit"
            onSubmitEditing={() => setFocus('password')}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={7}
            placeholder="123456"
            returnKeyType="next"
            required
            {...register('code')}
            error={fieldError(errors, 'code')}
          />}
          <PasswordInput
            onSubmitEditing={onSubmit}
            label="New password"
            hint="At least 8 characters."
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            required
            {...register('password')}
            error={fieldError(errors, 'password')}
          />
        </>
      )}
    />
  );
}
