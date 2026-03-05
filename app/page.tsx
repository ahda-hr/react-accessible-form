'use client';

import { useState, useEffect } from 'react';
import { BasicForm } from '@/app/examples/BasicForm';
import { GlobalStatusForm } from '@/app/examples/GlobalStatusForm';
import { ErrorSummaryForm } from '@/app/examples/ErrorSummaryForm';
import { BothPatternsForm } from '@/app/examples/BothPatternsForm';
import { CompleteContactForm } from '@/app/examples/CompleteContactForm';

const EXAMPLES = [
  { id: 'basic', label: 'Basic form', Component: BasicForm },
  { id: 'global-status', label: 'Pattern 1: Global status', Component: GlobalStatusForm },
  { id: 'error-summary', label: 'Pattern 2: Error summary', Component: ErrorSummaryForm },
  { id: 'both', label: 'Both patterns', Component: BothPatternsForm },
  { id: 'complete', label: 'Complete contact form', Component: CompleteContactForm },
] as const;

type ExampleId = (typeof EXAMPLES)[number]['id'];

const STORAGE_KEY = 'accessible-form-example';

export default function Home() {
  const [selectedExample, setSelectedExample] = useState<ExampleId>('basic');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && typeof sessionStorage !== 'undefined') {
      const stored = sessionStorage.getItem(STORAGE_KEY) as ExampleId | null;
      if (stored && EXAMPLES.some((e) => e.id === stored)) {
        setSelectedExample(stored);
      }
    }
  }, [mounted]);

  useEffect(() => {
    if (mounted && typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, selectedExample);
    }
  }, [mounted, selectedExample]);

  const current = EXAMPLES.find((e) => e.id === selectedExample)!;
  const CurrentComponent = current.Component;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
          Accessible form examples
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mb-8">
          Runnable examples for the article &quot;Accessible Form in React with
          React Hook Form&quot;. Use the dropdown to switch between patterns.
        </p>

        <div className="mb-8">
          <label
            htmlFor="example-picker"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
          >
            Choose an example
          </label>
          <select
            id="example-picker"
            value={selectedExample}
            onChange={(e) => setSelectedExample(e.target.value as ExampleId)}
            className="w-full max-w-md border border-zinc-300 dark:border-zinc-600 rounded px-3 py-2 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-800 dark:focus:ring-zinc-200"
            aria-describedby="example-picker-description"
          >
            {EXAMPLES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <p
            id="example-picker-description"
            className="text-sm text-zinc-500 dark:text-zinc-400 mt-1"
          >
            Each example demonstrates different accessibility patterns for form
            validation and status announcements.
          </p>
        </div>

        <section
          aria-labelledby="example-heading"
          className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm"
        >
          <h2 id="example-heading" className="sr-only">
            {current.label}
          </h2>
          <CurrentComponent />
        </section>
      </main>
    </div>
  );
}
