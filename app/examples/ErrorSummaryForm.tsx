'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { simpleFormSchema, type SimpleFormData } from '@/app/lib/schemas';
import { ErrorSummary } from '@/app/components/ErrorSummary';

export function ErrorSummaryForm() {
  const [showErrorSummary, setShowErrorSummary] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SimpleFormData>({
    resolver: zodResolver(simpleFormSchema),
  });

  const onError = () => {
    setShowErrorSummary(true);
  };

  const onSubmit = async () => {
    setShowErrorSummary(false);
    await new Promise((resolve) => setTimeout(resolve, 500));
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onError)}
      className="space-y-4 max-w-md"
      noValidate
    >
      <ErrorSummary errors={errors} isVisible={showErrorSummary} />

      <div>
        <label htmlFor="email" className="block font-medium mb-1">
          Email
        </label>
        <input
          id="email"
          type="email"
          {...register('email')}
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className={`w-full border rounded px-3 py-2 ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.email && (
          <span id="email-error" role="alert" className="text-red-600 text-sm mt-1 block">
            {errors.email.message}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block font-medium mb-1">
          Password
        </label>
        <input
          id="password"
          type="password"
          {...register('password')}
          aria-invalid={errors.password ? 'true' : 'false'}
          aria-describedby={errors.password ? 'password-error' : undefined}
          className={`w-full border rounded px-3 py-2 ${
            errors.password ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.password && (
          <span id="password-error" role="alert" className="text-red-600 text-sm mt-1 block">
            {errors.password.message}
          </span>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-4 py-2 bg-zinc-800 text-white rounded hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
