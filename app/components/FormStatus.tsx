'use client';

import { useEffect, useRef } from 'react';

interface FormStatusProps {
  message: string;
  type: 'error' | 'success' | 'info';
}

export function FormStatus({ message, type }: FormStatusProps) {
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

  const typeStyles =
    type === 'error'
      ? 'bg-red-50 text-red-900 border-red-200'
      : type === 'success'
        ? 'bg-green-50 text-green-900 border-green-200'
        : 'bg-blue-50 text-blue-900 border-blue-200';

  return (
    <div
      ref={liveRegionRef}
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      className={`rounded border p-4 mb-4 form-status form-status--${type} ${typeStyles}`}
      style={{ minHeight: message ? 'auto' : 0 }}
    />
  );
}
