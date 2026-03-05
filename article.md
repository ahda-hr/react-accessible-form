# Accessible Form in React with React Hook Form

## Introduction

Form is one of the most critical aspect on the web

Developers focusing on make the form accessible by set proper labeling and keyboard interaction

Form submission status accessibility often overlooked 

This article focus on building accessible form status accessibility for React using React Hook Form

## The Problem: Silent Form Failures

In a typical React form, when user submit the form with invalid data, visual user can see the error messages but screen reader user didn’t hear anything.

The screen reader can’t announce the error messages because screen readers only announce changes that occur within ARIA live regions or through focus changes.

React Hook Form handles many accessibility basics automatically, but not the error message announcement problem

## React Hook Form Accessibility Basics

React Hook Form provide accessibility foundations out of the box. 

This is the basic setup example:

```tsx
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const formSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormData = z.infer<typeof formSchema>;

function ExampleForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...register('email')}
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <span id="email-error" role="alert">
            {errors.email.message}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          {...register('password')}
          aria-invalid={errors.password ? 'true' : 'false'}
          aria-describedby={errors.password ? 'password-error' : undefined}
        />
        {errors.password && (
          <span id="password-error" role="alert">
            {errors.password.message}
          </span>
        )}
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}
```

React Hook Form automatically manages several accessibility features through the `formState`:

- `errors` object: Contains all validation errors with field-specific messages
- `isSubmitting`: Boolean indicating submission in progress
- `isValid`: Whether the form passes validation
- Field attributes: When using `register()`, it connects fields to the validation state

React Hook Form doesn’t handle:

- Announce validation failures to screen readers when submit is clicked
- Announce successful form submissions
- Manage loading state announcements
- Create ARIA live regions for status updates
- Provide error summaries at the form level

## Form Submission Status Announcements

When a user submits a form, they need immediate feedback about what happened whether they can see the screen or not

### ARIA Live Regions

ARIA live regions are special areas of the page that screen readers monitor for changes. 

When content inside a live region changes, the screen reader announces it without moving focus

Two primary approaches:

- `role="status"` with `aria-live="polite"`
    - Announces changes when the screen reader finishes its current task
    - Best for non-critical updates like success messages
    - Won't interrupt the user mid-sentence
- `role="alert"` with `aria-live="assertive"`
    - Interrupts the screen reader immediately
    - Best for critical errors that require immediate attention
    - Use sparingly to avoid overwhelming users

### Pattern 1: Global form status announcements

```tsx
import { useEffect, useRef } from 'react';

interface FormStatusProps {
  message: string;
  type: 'error' | 'success' | 'info';
}

function FormStatus({ message, type }: FormStatusProps) {
  const liveRegionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ensure the live region exists before content changes
    if (liveRegionRef.current && message) {
      // Clear and re-populate to ensure announcement
      liveRegionRef.current.textContent = '';
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = message;
        }
      }, 100);
    }
  }, [message]);

  const role = type === 'error' ? 'alert' : 'status';
  const ariaLive = type === 'error' ? 'assertive' : 'polite';

  return (
    <div
      ref={liveRegionRef}
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      className={`form-status form-status--${type}`}
    >
      {/* Content is managed by the effect to ensure announcements */}
    </div>
  );
}
```

Notes:

- The live region must exist in the DOM before content changes. If you add the live region and its content simultaneously, many screen readers won't announce it.
- `aria-atomic="true"` ensures the entire message is announced, not just the changed portion. This is critical for iOS VoiceOver.
- Clear and repopulate the live region to ensure announcements work reliably, especially when the same error occurs twice.

Integrate the component with the React Hook Form:

```tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const formSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormData = z.infer<typeof formSchema>;

function ExampleForm() {
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'error' | 'success' | 'info'>('info');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setStatusMessage('Submitting form...');
      setStatusType('info');

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setStatusMessage('Form submitted successfully!');
      setStatusType('success');
    } catch (error) {
      setStatusMessage('Failed to submit form. Please try again.');
      setStatusType('error');
    }
  };

  const onError = () => {
    const errorCount = Object.keys(errors).length;
    setStatusMessage(
      `Form submission failed. ${errorCount} ${
        errorCount === 1 ? 'field has' : 'fields have'
      } errors. Please correct them and try again.`
    );
    setStatusType('error');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onError)}>
      {/* Live region for status announcements */}
      <FormStatus message={statusMessage} type={statusType} />

      {/* Form fields */}
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...register('email')}
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <span id="email-error" className="error">
            {errors.email.message}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          {...register('password')}
          aria-invalid={errors.password ? 'true' : 'false'}
          aria-describedby={errors.password ? 'password-error' : undefined}
        />
        {errors.password && (
          <span id="password-error" className="error">
            {errors.password.message}
          </span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

Notes:

- React Hook Form's `handleSubmit` accepts a second function for validation errors
- Use this `onError` callback to announce validation failures
- The status message provides context: "2 fields have errors" tells users exactly what went wrong
- Individual field errors are still announced inline, but the global status gives users the big picture

Purpose: 

Provides immediate auditory feedback to screen reader users about what's happening with the form.

Key characteristics:

- Invisible/minimal visual presence (or styled subtly)
- Primary purpose is screen reader announcements
- Announces state changes: "Submitting...", "Success!", "Failed - 3 errors"
- Uses ARIA live regions (role="alert" or role="status")
- Transient messages - the content changes based on form state
- Does NOT get keyboard focus
- Announces ALL form states: loading, success, validation failure, server errors

Example announcement:

*"Form submission failed. 3 fields have errors. Please correct them and try again."*

When it announces:

- When user clicks submit with client-side validation errors
- When server returns validation errors
- When form is submitting
- When submission succeeds or fails

### Pattern 2: Error summary at form top

For complex forms, WCAG 3.3.1 recommends an error summary that lists all errors at the top of the form. 

This is helpful for long forms where errors might be off-screen

```tsx
import { useEffect, useRef } from 'react';
import { useForm, FieldErrors } from 'react-hook-form';

interface ErrorSummaryProps {
  errors: FieldErrors;
  isVisible: boolean;
}

function ErrorSummary({ errors, isVisible }: ErrorSummaryProps) {
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && summaryRef.current) {
      // Move focus to error summary when it appears
      summaryRef.current.focus();
    }
  }, [isVisible]);

  if (!isVisible || Object.keys(errors).length === 0) {
    return null;
  }

  const errorEntries = Object.entries(errors);

  return (
    <div
      ref={summaryRef}
      role="alert"
      aria-labelledby="error-summary-title"
      tabIndex={-1}
      className="error-summary"
    >
      <h2 id="error-summary-title">
        There {errorEntries.length === 1 ? 'is' : 'are'} {errorEntries.length}{' '}
        {errorEntries.length === 1 ? 'error' : 'errors'} with your submission
      </h2>
      <ul>
        {errorEntries.map(([fieldName, error]) => (
          <li key={fieldName}>
            <a href={`#${fieldName}`} onClick={(e) => handleErrorClick(e, fieldName)}>
              {error.message as string}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function handleErrorClick(e: React.MouseEvent, fieldName: string) {
  e.preventDefault();
  const field = document.getElementById(fieldName);
  if (field) {
    field.focus();
  }
}
```

Integrate with the React Hook Form:

```tsx
function FormWithErrorSummary() {
  const [showErrorSummary, setShowErrorSummary] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onError = () => {
    setShowErrorSummary(true);
  };

  const onSubmit = async (data: FormData) => {
    setShowErrorSummary(false);
    // Handle submission
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onError)}>
      <ErrorSummary errors={errors} isVisible={showErrorSummary} />
      {/* Rest of form */}
    </form>
  );
}
```

Notes:

- `role="alert"` announces the error summary immediately
- Focus is moved to the summary, giving keyboard users a clear starting point
- Links in the summary jump directly to problematic fields
- The heading provides a clear count of errors

Purpose:

Provides a **visual list** of all errors with **keyboard navigation** to help users find and fix issues.

Key characteristics:

- Highly visible - appears at the top of the form with clear styling
- Lists every field error with links to jump to each field
- Gets keyboard focus when it appears (via `focus()`)
- Uses `role="alert"` for the container
- Persistent - stays visible until errors are fixed
- Only appears for validation errors (not loading states or success)
- Helps users with cognitive disabilities and keyboard-only users

Example content:

*There are 3 errors with your submission:*

- *Email: Please enter a valid email address [link]*
- *Password: Password must be at least 8 characters [link]*
- *Phone: Phone must be 10 digits [link]*

When it appears:

- Only when form has validation errors (client or server)
- Does NOT announce loading or success states

### Pattern 3: Individual field error announcements

By using `onBlur` , the error will be announced when user leave the field

```tsx
<input
  {...register('email', {
    onBlur: () => {
      // Error will be announced when user leaves the field
    }
  })}
/>
```

### When to Use Pattern 1: Global status and Pattern 2: Error Summary (or Both)

When to Use Each (or Both)
Use Pattern 1 alone:

- Simple forms (3-5 fields)
- When you want minimal visual impact
- When errors are close to their fields
- Mobile-first designs where space is limited

Use Pattern 2 alone:

- Long forms where errors might be off-screen
- Complex multi-step forms
- When you don't need loading/success announcements
- Government or enterprise forms (WCAG compliance focus)

Use both together: 

- Long or complex forms
- When you need both immediate feedback AND navigation
- Best overall accessibility coverage
- Satisfies multiple WCAG criteria

User Experience Flow

- With Pattern 1 only:
    - User clicks submit
    - Screen reader: "Form submission failed. 3 fields have errors"
    - User tabs through fields to find errors
- With Pattern 2 only:
    - User clicks submit
    - Focus moves to error summary
    - Screen reader: "There are 3 errors. Email: Please enter valid email"
    - User can click links to jump to errors
- With both patterns:
    - User clicks submit
    - Pattern 1: Screen reader immediately announces "Form has 3 errors"
    - Pattern 2: Focus moves to error summary
    - Screen reader reads: "There are 3 errors with your submission"User can navigate the error list and jump to fields

## Server-Side Validation & Error Handling

Server side validation is necessary for:

- Security: Preventing malicious data injection
- Business rules: Checking if a username is already taken
- Database constraints: Ensuring data integrity
- External validation: Verifying data with third-party services

### Pattern 1: Using `setError` for server errors

React Hook Form's `setError` method allows to inject errors that behave like client-side validation errors

Example using `setError` with `FormStatus` on React Hook Form

```tsx
import { useForm } from 'react-hook-form';

interface ServerError {
  field: string;
  message: string;
}

interface ApiErrorResponse {
  errors: ServerError[];
}

function ExampleForm() {
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'error' | 'success'>('error');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      setStatusMessage('Submitting form...');
      setStatusType('info');

      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData: ApiErrorResponse = await response.json();
        
        // Map server errors to form fields
        errorData.errors.forEach((error) => {
          setError(error.field as keyof FormData, {
            type: 'server',
            message: error.message,
          });
        });

        // Announce the failure
        setStatusMessage(
          `Form submission failed. Please correct the errors and try again.`
        );
        setStatusType('error');
        return;
      }

      setStatusMessage('Registration successful!');
      setStatusType('success');
    } catch (error) {
      // Network error or unexpected error
      setStatusMessage(
        'Unable to submit form. Please check your connection and try again.'
      );
      setStatusType('error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormStatus message={statusMessage} type={statusType} />
      {/* Form fields */}
    </form>
  );
}
```

### Pattern 2: Root-level errors for global server errors

Some server errors aren't tied to specific fields (like "Service unavailable" or "Rate limit exceeded")

```tsx
const onSubmit = async (data: FormData) => {
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      if (result.errors) {
        // Field-specific errors
        result.errors.forEach((error: ServerError) => {
          setError(error.field as keyof FormData, {
            type: 'server',
            message: error.message,
          });
        });
      } else {
        // Global server error
        setError('root.serverError', {
          type: 'server',
          message: result.message || 'An unexpected error occurred',
        });
      }

      setStatusMessage('Form submission failed. Please review the errors.');
      setStatusType('error');
      return;
    }

    setStatusMessage('Form submitted successfully!');
    setStatusType('success');
  } catch (error) {
    // Network failure
    setError('root.serverError', {
      type: 'network',
      message: 'Network error. Please check your connection.',
    });
    setStatusMessage('Unable to reach server. Please try again.');
    setStatusType('error');
  }
};

// Display root errors in the form
return (
  <form onSubmit={handleSubmit(onSubmit)}>
    <FormStatus message={statusMessage} type={statusType} />
    
    {errors.root?.serverError && (
      <div role="alert" className="global-error">
        {errors.root.serverError.message}
      </div>
    )}
    
    {/* Rest of form */}
  </form>
);
```

## Loading States & Form Submission Feedback

Loading states need to be announced, not just shown visually

React Hook Form provides `isSubmitting` in `formState`

Submit handler must return a Promise

Always use try-catch to prevent `isSubmitting` getting stuck

```tsx
function FormWithLoadingState() {
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'error' | 'success' | 'info'>('info');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      // Announce loading state
      setStatusMessage('Submitting your form, please wait...');
      setStatusType('info');

      await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      // Announce success
      setStatusMessage('Form submitted successfully!');
      setStatusType('success');
    } catch (error) {
      // Announce error
      setStatusMessage('Submission failed. Please try again.');
      setStatusType('error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormStatus message={statusMessage} type={statusType} />

      {/* Form fields */}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Submitting...
          </>
        ) : (
          'Submit'
        )}
      </button>
    </form>
  );
}
```

Notes:

- `disabled={isSubmitting}`: Prevents multiple submissions
- `aria-busy={isSubmitting}`: Tells screen readers the button is processing
- Visual loading indicator: Spinner for sighted users
- Text change: "Submitting..." provides context
- Live region announcement: Status message keeps users informed

## Complete Working Example

```tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// Types
const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof formSchema>;

// FormStatus Component
interface FormStatusProps {
  message: string;
  type: 'error' | 'success' | 'info';
}

function FormStatus({ message, type }: FormStatusProps) {
  const liveRegionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (liveRegionRef.current && message) {
      liveRegionRef.current.textContent = '';
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = message;
        }
      }, 100);
    }
  }, [message]);

  const role = type === 'error' ? 'alert' : 'status';
  const ariaLive = type === 'error' ? 'assertive' : 'polite';

  return (
    <div
      ref={liveRegionRef}
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      className={`rounded p-4 mb-4 ${
        type === 'error' ? 'bg-red-50 text-red-900' :
        type === 'success' ? 'bg-green-50 text-green-900' :
        'bg-blue-50 text-blue-900'
      }`}
      style={{ minHeight: message ? 'auto' : '0' }}
    />
  );
}

// Main Form Component
export default function ExampleForm() {
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'error' | 'success' | 'info'>('info');

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur', // Validate on blur for better UX
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      setStatusMessage('Submitting your message, please wait...');
      setStatusType('info');

      // Simulate API call (replace with actual API endpoint)
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle server validation errors
        if (errorData.errors) {
          errorData.errors.forEach((error: { field: string; message: string }) => {
            setError(error.field as keyof ContactFormData, {
              type: 'server',
              message: error.message,
            });
          });
          setStatusMessage(
            'Form submission failed. Please correct the errors and try again.'
          );
        } else {
          setStatusMessage('Submission failed. Please try again later.');
        }
        setStatusType('error');
        return;
      }

      // Success
      setStatusMessage('Thank you! Your message has been sent successfully.');
      setStatusType('success');
      reset(); // Clear form after successful submission
    } catch (error) {
      setStatusMessage('Unable to submit form. Please check your connection.');
      setStatusType('error');
    }
  };

  const onError = () => {
    const errorCount = Object.keys(errors).length;
    setStatusMessage(
      `Form submission failed. ${errorCount} ${
        errorCount === 1 ? 'field has' : 'fields have'
      } errors. Please correct them and try again.`
    );
    setStatusType('error');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Contact Us</h1>

      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate>
        {/* Status announcements for screen readers */}
        <FormStatus message={statusMessage} type={statusType} />

        <fieldset disabled={isSubmitting} className="space-y-6">
          <legend className="sr-only">Contact Information</legend>

          {/* First Name */}
          <div>
            <label htmlFor="firstName" className="block font-medium mb-1">
              First Name <span aria-label="required">*</span>
            </label>
            <input
              id="firstName"
              type="text"
              {...register('firstName')}
              aria-invalid={errors.firstName ? 'true' : 'false'}
              aria-describedby={errors.firstName ? 'firstName-error' : undefined}
              className={`w-full border rounded px-3 py-2 ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.firstName && (
              <span id="firstName-error" className="text-red-600 text-sm mt-1 block">
                {errors.firstName.message}
              </span>
            )}
          </div>

          {/* Last Name */}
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
              <span id="lastName-error" className="text-red-600 text-sm mt-1 block">
                {errors.lastName.message}
              </span>
            )}
          </div>

          {/* Email */}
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
              <span id="email-error" className="text-red-600 text-sm mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Phone */}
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
              <span id="phone-error" className="text-red-600 text-sm mt-1 block">
                {errors.phone.message}
              </span>
            )}
          </div>

          {/* Message */}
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
              <span id="message-error" className="text-red-600 text-sm mt-1 block">
                {errors.message.message}
              </span>
            )}
          </div>
        </fieldset>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className={`mt-6 px-6 py-3 rounded font-medium ${
            isSubmitting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}
```

## Conclusion

While React Hook Form already support basic accessibility, to create fully accessible forms we should consider screen reader announcements, loading states, and proper error handling

## Additional Resources

- React Hook Form Documentation: [https://react-hook-form.com/](https://react-hook-form.com/)
- WCAG 3.3 Input Assistance: [https://www.w3.org/WAI/WCAG21/Understanding/input-assistance](https://www.w3.org/WAI/WCAG21/Understanding/input-assistance)
- ARIA Authoring Practices: [https://www.w3.org/WAI/ARIA/apg/patterns/](https://www.w3.org/WAI/ARIA/apg/patterns/)
- WebAIM Form Validation: [https://webaim.org/articles/formvalidation/](https://webaim.org/articles/formvalidation/)
- Deque Accessibility Blog: [https://www.deque.com/blog/](https://www.deque.com/blog/)