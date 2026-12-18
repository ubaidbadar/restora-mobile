import type { ReactNode } from 'react';
import { Keyboard, Text, View } from 'react-native';
import type { FieldValues } from 'react-hook-form';
import type FormComponentProps from '@/types/form_component_props';
import type FormProps from '@/types/form_props';
import Button from '@/ui/button';
import Form from '@/ui/form';
import AuthCard from './auth_card';

interface AuthFormProps {
  title: string;
  subtitle: string;
  footer?: ReactNode;
  intro?: ReactNode;
  withTopInset?: boolean;
  schema: FormProps['schema'];
  defaultValues?: FieldValues;
  submitLabel: string;
  /** What the button says while saving, e.g. "Signing in…", so a slow connection never looks like a dead tap. */
  busyLabel?: string;
  fields: (form: FormComponentProps) => ReactNode;
  onSubmit: NonNullable<FormProps['onSubmit']>;
}

/** The form shared by sign in, create account and the first-run setup. The server's answer shows above the button. */
export default function AuthForm({ title, subtitle, footer, intro, withTopInset, schema, defaultValues, submitLabel, busyLabel = 'Please wait…', fields, onSubmit }: AuthFormProps) {
  return (
    <Form
      schema={schema}
      defaultValues={defaultValues}
      className="flex-1"
      onSubmit={(submission) => {
        Keyboard.dismiss();
        return onSubmit(submission);
      }}
      component={(form) => (
        <AuthCard
          title={title}
          subtitle={subtitle}
          edges={withTopInset ? undefined : ['bottom', 'left', 'right']}
          footer={footer}
          action={
            <Button testID="auth-submit" size="lg" disabled={form.loading} onPress={form.onSubmit}>
              {form.loading ? busyLabel : submitLabel}
            </Button>
          }
        >
          {intro}
          <View className="gap-4">{fields(form)}</View>
          {form.error && (
            <Text accessibilityRole="alert" className="rounded-control bg-danger-50 px-3 py-2.5 text-sm font-medium text-danger-700">
              {form.error}
            </Text>
          )}
        </AuthCard>
      )}
    />
  );
}
