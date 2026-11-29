'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { SignupSchema, type SignupInput } from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/form-field';
import { Input } from '@/components/ui/input';
import { ClientApiError } from '@/lib/api/client-fetch';
import { useSignup } from '@/lib/auth/use-auth';
import { useMessages } from '@/lib/i18n/language-provider';
import { signupMessages } from '@/lib/i18n/messages/signup';

export default function SignupPage() {
  const router = useRouter();
  const signup = useSignup();
  const t = useMessages(signupMessages);
  const fieldError = (message: string | undefined) => (message ? (t.validation[message] ?? message) : undefined);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(SignupSchema),
    defaultValues: {
      consentCamera: false,
      consentMicrophone: false,
      consentAiProcessing: false,
      confirmedAdult: false as unknown as true,
      acceptedTerms: false as unknown as true,
    },
  });

  const consentCamera = watch('consentCamera');
  const consentMicrophone = watch('consentMicrophone');
  const consentAiProcessing = watch('consentAiProcessing');
  const confirmedAdult = watch('confirmedAdult');
  const acceptedTerms = watch('acceptedTerms');

  const onSubmit = handleSubmit(async (values) => {
    try {
      const trimmedValues = {
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password.trim(),
        confirmPassword: values.confirmPassword.trim(),
      };

      await signup.mutateAsync(trimmedValues);
      router.push('/onboarding/health-profile');
    } catch (error) {
      if (error instanceof ClientApiError) {
        setError('root', { message: error.message });
      }
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <FormField label={t.fullName} htmlFor="fullName" error={fieldError(errors.fullName?.message)}>
            <Input
              id="fullName"
              autoComplete="name"
              {...register('fullName', { setValueAs: (value) => String(value ?? '').trim() })}
            />
          </FormField>

          <FormField label={t.email} htmlFor="email" error={fieldError(errors.email?.message)}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email', { setValueAs: (value) => String(value ?? '').trim() })}
            />
          </FormField>

          <FormField label={t.password} htmlFor="password" error={fieldError(errors.password?.message)}>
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
            label={t.confirmPassword}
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
                aria-label={showConfirmPassword ? t.hideConfirmPassword : t.showConfirmPassword}
                title={showConfirmPassword ? t.hideConfirmPassword : t.showConfirmPassword}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          <div className="space-y-3 rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">{t.deviceNote}</p>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={consentCamera}
                onCheckedChange={(checked) => setValue('consentCamera', checked === true)}
              />
              {t.consentCamera}
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={consentMicrophone}
                onCheckedChange={(checked) => setValue('consentMicrophone', checked === true)}
              />
              {t.consentMicrophone}
            </label>
            {/* Consent wording (English and Hindi) approved by the privacy owner, 26 Nov 2026. Optional and unchecked by default. */}
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={consentAiProcessing}
                onCheckedChange={(checked) => setValue('consentAiProcessing', checked === true)}
              />
              <span>{t.consentAiProcessing}</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={confirmedAdult}
                onCheckedChange={(checked) => setValue('confirmedAdult', (checked === true) as true)}
              />
              {t.confirmedAdult}
            </label>
            {errors.confirmedAdult ? (
              <p role="alert" className="text-xs text-destructive">
                {fieldError(errors.confirmedAdult.message)}
              </p>
            ) : null}
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={acceptedTerms}
                onCheckedChange={(checked) => setValue('acceptedTerms', (checked === true) as true)}
              />
              <span>
                {t.acceptBefore}{' '}
                <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  {t.terms}
                </Link>{' '}
                {t.and}{' '}
                <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  {t.privacyPolicy}
                </Link>
                {t.acceptAfter}
              </span>
            </label>
            {errors.acceptedTerms ? (
              <p role="alert" className="text-xs text-destructive">
                {fieldError(errors.acceptedTerms.message)}
              </p>
            ) : null}
          </div>

          {errors.root ? <Alert variant="error">{errors.root.message}</Alert> : null}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t.submitting : t.submit}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          {t.haveAccount}{' '}
          <Link href="/login" className="text-primary underline-offset-4 hover:underline">
            {t.signIn}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
