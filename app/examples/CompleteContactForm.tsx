'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  contactFormSchema,
  type ContactFormData,
} from '@/app/lib/schemas';
import { FormStatus } from '@/app/components/FormStatus';

export function CompleteContactForm() {
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'error' | 'success' | 'info'>(
    'info'
  );
  const [simulateServerError, setSimulateServerError] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: 'onBlur',
  });

  const onSubmit = async () => {
    try {
      setStatusMessage('Submitting your message, please wait...');
      setStatusType('info');

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1200));

      if (simulateServerError) {
        setError('email', {
          type: 'server',
          message: 'This email is already registered.',
        });
        setError('phone', {
          type: 'server',
          message: 'This phone number is already in use.',
        });
        setStatusMessage(
          'Form submission failed. Please correct the errors and try again.'
        );
        setStatusType('error');
        return;
      }

      setStatusMessage('Thank you! Your message has been sent successfully.');
      setStatusType('success');
      reset();
    } catch {
      setStatusMessage('Unable to submit form. Please check your connection.');
      setStatusType('error');
    }
  };

  const onError = () => {
    const errorCount = Object.keys(errors).filter((k) => k !== 'root').length;
    const message =
      errorCount > 0
        ? `Form submission failed. ${errorCount} ${
            errorCount === 1 ? 'field has' : 'fields have'
          } errors. Please correct them and try again.`
        : 'Form submission failed. Please correct the errors and try again.';
    setStatusMessage(message);
    setStatusType('error');
  };

  return (
    <div className="max-w-2xl w-full">
      <h2 className="text-2xl font-bold mb-4">Contact Us</h2>

      <form
        onSubmit={handleSubmit(onSubmit, onError)}
        className="space-y-6"
        noValidate
      >
        <FormStatus message={statusMessage} type={statusType} />

        <fieldset disabled={isSubmitting} className="space-y-6 border-0 p-0">
          <legend className="sr-only">Contact Information</legend>

          <div>
            <label htmlFor="firstName" className="block font-medium mb-1">
              First Name <span aria-label="required">*</span>
            </label>
            <input
              id="firstName"
              type="text"
              {...register('firstName')}
              aria-invalid={errors.firstName ? 'true' : 'false'}
              aria-describedby={
                errors.firstName ? 'firstName-error' : undefined
              }
              className={`w-full border rounded px-3 py-2 ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.firstName && (
              <span
                id="firstName-error"
                role="alert"
                className="text-red-600 text-sm mt-1 block"
              >
                {errors.firstName.message}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="lastName" className="block font-medium mb-1">
              Last Name <span aria-label="required">*</span>
            </label>
            <input
              id="lastName"
              type="text"
              {...register('lastName')}
              aria-invalid={errors.lastName ? 'true' : 'false'}
              aria-describedby={errors.lastName ? 'lastName-error' : undefined}
              className={`w-full border rounded px-3 py-2 ${
                errors.lastName ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.lastName && (
              <span
                id="lastName-error"
                role="alert"
                className="text-red-600 text-sm mt-1 block"
              >
                {errors.lastName.message}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block font-medium mb-1">
              Email Address <span aria-label="required">*</span>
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
              <span
                id="email-error"
                role="alert"
                className="text-red-600 text-sm mt-1 block"
              >
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block font-medium mb-1">
              Phone Number <span aria-label="required">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              {...register('phone')}
              aria-invalid={errors.phone ? 'true' : 'false'}
              aria-describedby={
                errors.phone ? 'phone-error phone-hint' : 'phone-hint'
              }
              className={`w-full border rounded px-3 py-2 ${
                errors.phone ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            <span id="phone-hint" className="text-sm text-gray-600 mt-1 block">
              Enter 10 digits without spaces or dashes
            </span>
            {errors.phone && (
              <span
                id="phone-error"
                role="alert"
                className="text-red-600 text-sm mt-1 block"
              >
                {errors.phone.message}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="message" className="block font-medium mb-1">
              Message <span aria-label="required">*</span>
            </label>
            <textarea
              id="message"
              rows={4}
              {...register('message')}
              aria-invalid={errors.message ? 'true' : 'false'}
              aria-describedby={errors.message ? 'message-error' : undefined}
              className={`w-full border rounded px-3 py-2 ${
                errors.message ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.message && (
              <span
                id="message-error"
                role="alert"
                className="text-red-600 text-sm mt-1 block"
              >
                {errors.message.message}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="simulate-server-error"
              type="checkbox"
              checked={simulateServerError}
              onChange={(e) => setSimulateServerError(e.target.checked)}
              className="rounded border-gray-300"
            />
            <label htmlFor="simulate-server-error" className="text-sm">
              Simulate server error (for demo)
            </label>
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className={`mt-6 px-6 py-3 rounded font-medium ${
            isSubmitting
              ? 'bg-gray-400 cursor-not-allowed text-gray-200'
              : 'bg-zinc-800 hover:bg-zinc-700 text-white'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
