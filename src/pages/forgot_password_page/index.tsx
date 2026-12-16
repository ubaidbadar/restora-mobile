import { Link, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import AuthCard from '@/components/auth_card';
import Button from '@/ui/button';
import CodeForm from './code_form';
import RequestForm from './request_form';

/** Forgot password: ask for a code by email, then enter it with a new password. */
export default function ForgotPasswordPage() {
  const params = useLocalSearchParams<{ email?: string; token?: string; error?: string }>();
  const token = typeof params.token === 'string' && !params.error ? params.token : '';
  const email = typeof params.email === 'string' && !params.error ? params.email : '';

  return (
    <AuthCard
      title={token || email ? 'Choose a new password' : 'Reset your password'}
      subtitle={
        token ? 'Choose a new password. This signs you out on every device.' : email
          ? `If ${email} has an account, we sent it a 6-digit code. It works for 10 minutes.`
          : "Enter your email. We'll send you a code to choose a new password."
      }
      footer={
        <Link href="/sign_in" dismissTo asChild>
          <Button variant="primaryLink">Back to sign in</Button>
        </Link>
      }
    >
      {params.error ? <Text accessibilityRole="alert" className="text-base text-danger-700">This link is invalid or expired. Ask for a new code.</Text> : null}
      {token || email ? <CodeForm key={token || email} email={email} token={token} /> : <RequestForm />}
    </AuthCard>
  );
}
