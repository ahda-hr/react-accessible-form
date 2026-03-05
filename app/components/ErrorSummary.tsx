'use client';

import { useEffect, useRef } from 'react';
import type { FieldErrors } from 'react-hook-form';

interface ErrorSummaryProps {
  errors: FieldErrors;
  isVisible: boolean;
}

function handleErrorClick(e: React.MouseEvent, fieldName: string) {
  e.preventDefault();
  const field = document.getElementById(fieldName);
  if (field) {
    (field as HTMLInputElement | HTMLTextAreaElement).focus();
  }
}

export function ErrorSummary({ errors, isVisible }: ErrorSummaryProps) {
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible && summaryRef.current) {
      summaryRef.current.focus();
    }
  }, [isVisible]);

  const errorEntries = Object.entries(errors).filter(
    ([key]) => key !== 'root'
  ) as [string, { message?: string }][];

  if (!isVisible || errorEntries.length === 0) {
    return null;
  }

  return (
    <div
      ref={summaryRef}
      role="alert"
      aria-labelledby="error-summary-title"
      tabIndex={-1}
      className="error-summary rounded border border-red-300 bg-red-50 p-4 mb-4 text-red-900"
    >
      <h2 id="error-summary-title" className="text-lg font-semibold mb-2">
        There {errorEntries.length === 1 ? 'is' : 'are'} {errorEntries.length}{' '}
        {errorEntries.length === 1 ? 'error' : 'errors'} with your submission
      </h2>
      <ul className="list-disc list-inside space-y-1">
        {errorEntries.map(([fieldName, error]) => (
          <li key={fieldName}>
            <a
              href={`#${fieldName}`}
              onClick={(e) => handleErrorClick(e, fieldName)}
              className="underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 rounded"
            >
              {error.message as string}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
