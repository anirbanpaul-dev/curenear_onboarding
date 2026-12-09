'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  providerTypeLabels,
  providerTypes,
  registerProviderSchema,
  type RegisterProviderInput,
} from '@curenear/shared';
import { api, ApiClientError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterResponse {
  redirectTo: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterProviderInput>({
    resolver: zodResolver(registerProviderSchema),
    defaultValues: {
      provider_type: 'clinic',
      legal_name: '',
      contact_name: '',
      email: '',
      mobile: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { data } = await api.post<RegisterResponse>('/api/auth/register', values);
      router.replace(data.redirectTo.startsWith('/') ? data.redirectTo : '/portal');
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof ApiClientError
          ? error.message
          : 'Could not create the account. Try again.',
      );
    }
  });

  return (
    <form
      method="post"
      onSubmit={onSubmit}
      className="mt-8 space-y-5 rounded-lg border bg-card p-6 shadow-sm"
      noValidate
    >
      {formError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <div>
        <Label htmlFor="provider_type" required>
          Service category
        </Label>
        <Select id="provider_type" {...register('provider_type')}>
          {providerTypes.map((type) => (
            <option key={type} value={type}>
              {providerTypeLabels[type]}
            </option>
          ))}
        </Select>
        {errors.provider_type ? (
          <p className="text-xs text-destructive">{errors.provider_type.message}</p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="legal_name" required>
          Registered name
        </Label>
        <Input
          id="legal_name"
          autoComplete="organization"
          {...register('legal_name')}
          aria-invalid={errors.legal_name ? true : undefined}
        />
        <p className="field-help">The name on your registration certificate or licence.</p>
        {errors.legal_name ? (
          <p className="text-xs text-destructive">{errors.legal_name.message}</p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="contact_name" required>
          Your name
        </Label>
        <Input id="contact_name" autoComplete="name" {...register('contact_name')} />
        {errors.contact_name ? (
          <p className="text-xs text-destructive">{errors.contact_name.message}</p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="email" required>
          Email
        </Label>
        <Input id="email" type="email" autoComplete="email" {...register('email')} />
        <p className="field-help">You sign in with this address.</p>
        {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
      </div>

      <div>
        <Label htmlFor="mobile" required>
          Mobile number
        </Label>
        <Input
          id="mobile"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel-national"
          {...register('mobile')}
        />
        {errors.mobile ? <p className="text-xs text-destructive">{errors.mobile.message}</p> : null}
      </div>

      <div>
        <Label htmlFor="password" required>
          Password
        </Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password')}
        />
        <p className="field-help">At least 12 characters. Do not reuse another account password.</p>
        {errors.password ? (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Creating your account…' : 'Create account and continue'}
      </Button>
    </form>
  );
}
