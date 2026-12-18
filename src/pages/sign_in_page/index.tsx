import type Me from '@shared/me';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import AuthForm from '@/components/auth_form';
import GoogleSignIn from '@/components/google_sign_in';
import authClient from '@/config/auth_api';
import useAuthStore from '@/store/auth_store';
import Button from '@/ui/button';
import Input from '@/ui/input';
import PasswordInput from '@/ui/password_input';
import fieldError from '@/utils/field_error';
import passwordManager from './password_manager';
import SavedPassword from './saved_password';
import signInSchema from './schema';

/** Sign in with email and password. The answer carries `/me`, so the app opens without a second request. */
export default function SignInPage() {
  const [passwordKey, setPasswordKey] = useState(0);
  const [picked, setPicked] = useState(false);
  return (
    <AuthForm
      title="Sign in"
      subtitle="Welcome back to Restora."
      footer={
        <>
          <Text className="text-base text-muted">New to Restora?</Text>
          <Link href="/sign_up" asChild>
            <Button variant="primaryLink">Create an account</Button>
          </Link>
        </>
      }
      intro={<GoogleSignIn />}
      schema={signInSchema}
      defaultValues={{ email: '', password: '' }}
      submitLabel="Sign in"
      busyLabel="Signing in…"
      onSubmit={async ({ data, onSuccess, onError }) => {
        const { data: answer, error } = await authClient.signIn.email({ rememberMe: true, email: data.email, password: data.password });
        // Not confirmed yet: the server just emailed a fresh code.
        if (error?.code === 'EMAIL_NOT_VERIFIED') {
          onSuccess('');
          return router.push({ pathname: '/check_email', params: { email: data.email } });
        }
        if (error) return onError(error.message ?? 'Could not sign in. Try again.');
        const me = (answer as unknown as { me?: Me } | null)?.me;
        if (!me) return onError('Sign-in did not complete. Please try again.');
        onSuccess('');
        useAuthStore.getState().setMe(me);
        // The provider may wait for user input. Never block navigation on its response.
        if (passwordManager && !picked && answer) {
          void passwordManager.save(data.email, data.password).catch(() => undefined);
        }
      }}
      fields={({ register, errors, setFocus, onSubmit, watch, setValue, loading }) => (
        <>
          <Input
            label="Email"
            keyboardType="email-address"
            autoCorrect={false}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
            importantForAutofill="yes"
            onChangeText={() => setPicked(false)}
            testID="auth-email"
            submitBehavior="submit"
            onSubmitEditing={() => setFocus('password')}
            returnKeyType="next"
            required
            {...register('email')}
            error={fieldError(errors, 'email')}
          />
          <PasswordInput key={passwordKey} onChangeText={() => setPicked(false)} label="Password" autoComplete="current-password" textContentType="password" testID="auth-password" onSubmitEditing={onSubmit} returnKeyType="done" required {...register('password')} error={fieldError(errors, 'password')} />
          <View className="flex-row flex-wrap items-center justify-between">
            {passwordManager && <SavedPassword watch={watch} setValue={setValue} loading={loading} onSubmit={onSubmit} onPicked={() => { setPasswordKey((key) => key + 1); setPicked(true); }} />}
            <Link href="/forgot_password" asChild>
              <Button variant="primaryLink" size="sm" className="ms-auto">
                Forgot password?
              </Button>
            </Link>
          </View>
        </>
      )}
    />
  );
}
