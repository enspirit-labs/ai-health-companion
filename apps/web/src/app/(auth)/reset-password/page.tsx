'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ResetPasswordSchema, type ResetPasswordInput } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form-field';
import { Input } from '@/components/ui/input';
import { ClientApiError } from '@/lib/api/client-fetch';
import { useResetPassword } from '@/lib/auth/use-auth';
import { useMessages } from '@/lib/i18n/language-provider';
import { authMessages } from '@/lib/i18n/messages/auth';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetPassword = useResetPassword();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const t = useMessages(authMessages);
  const fieldError = (message: string | undefined) => (message ? (t.validation[message] ?? message) : undefined);
  const {
    register,
    setValue,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      token: searchParams.get('token') ?? '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const trimmedValues = {
        ...values,
        password: values.password.trim(),
        confirmPassword: values.confirmPassword.trim(),
      };

      await resetPassword.mutateAsync(trimmedValues);
      router.push('/login');
    } catch (error) {
      if (error instanceof ClientApiError) {
        setError('root', { message: error.message });
      }
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.resetPassword.title}</CardTitle>
        <CardDescription>{t.resetPassword.description}</CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <input type="hidden" {...register('email')} />
          <input type="hidden" {...register('token')} />

          <FormField label={t.resetPassword.newPassword} htmlFor="password" error={fieldError(errors.password?.message)}>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="pr-10"
                {...register('password', { setValueAs: (value) => String(value ?? '').trim() })}
                onBlur={(event) => {
                  const trimmed = event.currentTarget.value.trim();
                  event.currentTarget.value = trimmed;
                  setValue('password', trimmed, { shouldValidate: true, shouldDirty: true });
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                title={showPassword ? t.hidePassword : t.showPassword}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          <FormField
            label={t.resetPassword.confirmNewPassword}
            htmlFor="confirmPassword"
            error={fieldError(errors.confirmPassword?.message)}
          >
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className="pr-10"
                {...register('confirmPassword', { setValueAs: (value) => String(value ?? '').trim() })}
                onBlur={(event) => {
                  const trimmed = event.currentTarget.value.trim();
                  event.currentTarget.value = trimmed;
                  setValue('confirmPassword', trimmed, { shouldValidate: true, shouldDirty: true });
                }}
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? t.resetPassword.hideConfirmPassword : t.resetPassword.showConfirmPassword}
                title={showConfirmPassword ? t.resetPassword.hideConfirmPassword : t.resetPassword.showConfirmPassword}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          {errors.root ? <Alert variant="error">{errors.root.message}</Alert> : null}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t.resetPassword.submitting : t.resetPassword.submit}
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

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
