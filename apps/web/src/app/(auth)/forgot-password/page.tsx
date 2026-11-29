'use client';

import { useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ForgotPasswordSchema, type ForgotPasswordInput } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form-field';
import { Input } from '@/components/ui/input';
import { useForgotPassword } from '@/lib/auth/use-auth';
import { useMessages } from '@/lib/i18n/language-provider';
import { authMessages } from '@/lib/i18n/messages/auth';

export default function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const t = useMessages(authMessages);
  const fieldError = (message: string | undefined) => (message ? (t.validation[message] ?? message) : undefined);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(ForgotPasswordSchema) });

  const onSubmit = handleSubmit(async (values) => {
    const trimmedValues = {
      ...values,
      email: values.email.trim(),
    };

    const result = await forgotPassword.mutateAsync(trimmedValues);
    setDevResetToken(result.devResetToken ?? null);
  });

  if (forgotPassword.isSuccess) {
    return (
      <Card>
        <CardHeader className={devResetToken ? undefined : 'pb-6'}>
          <CardTitle>{t.forgotPassword.sentTitle}</CardTitle>
          <CardDescription>{t.forgotPassword.sentDescription(getValues('email'))}</CardDescription>
        </CardHeader>
        {devResetToken ? (
          <CardContent className="space-y-2 pb-6">
            <p className="text-xs text-muted-foreground">
              {t.forgotPassword.devLinkNote}
            </p>
            <Link
              href={`/reset-password?token=${devResetToken}&email=${encodeURIComponent(getValues('email'))}`}
              className="block break-all text-sm text-primary underline-offset-4 hover:underline"
            >
              {t.forgotPassword.devLinkLabel}
            </Link>
          </CardContent>
        ) : null}
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.forgotPassword.title}</CardTitle>
        <CardDescription>{t.forgotPassword.description}</CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField label={t.email} htmlFor="email" error={fieldError(errors.email?.message)}>
            <Input id="email" type="email" autoComplete="email" {...register('email')} />
          </FormField>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t.forgotPassword.submitting : t.forgotPassword.submit}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href="/login" className="text-primary underline-offset-4 hover:underline">
            {t.backToSignIn}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
