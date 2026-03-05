# Accessible Form Examples (React Hook Form)

Runnable examples for the article **"Accessible Form in React with React Hook Form"**. They demonstrate form status announcements, error summaries, and screen reader–friendly validation using React Hook Form, Zod, and ARIA live regions.

The full article is in this repo: [article.md](./article.md). It covers why form submission status accessibility matters, ARIA live regions, and when to use each pattern.

## Run the examples

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use the dropdown on the page to switch between examples.

## What’s inside

| Example | What it demonstrates |
|--------|------------------------|
| **Basic form** | Minimal accessible setup: labels, `aria-invalid`, `aria-describedby`, inline error messages with `role="alert"`. No global status or error summary. |
| **Pattern 1: Global status** | A single ARIA live region (`FormStatus`) that announces validation failures, loading, and success. Screen readers hear e.g. “Form submission failed. 2 fields have errors.” |
| **Pattern 2: Error summary** | A visible error summary at the top of the form with links that jump focus to each invalid field. Focus moves to the summary when it appears. |
| **Both patterns** | Global status announcements and the error summary together: immediate spoken feedback plus a list of errors with jump links. |
| **Complete contact form** | Full contact form with all five fields, `FormStatus`, server-style error handling (via “Simulate server error” checkbox), loading state, and `reset()` on success. |

## Testing with a screen reader

1. **Turn on a screen reader**
   - **Windows:** [NVDA](https://www.nvaccess.org/) (free) or Narrator.
   - **macOS:** VoiceOver (`Cmd + F5` or via System Settings).

2. **Try invalid submission**
   - Pick an example from the dropdown, leave fields empty or invalid, and submit.
   - You should hear validation feedback: either a global message (“Form submission failed. N fields have errors…”), and/or the error summary (with “There are N errors…” and links). For “Error summary” and “Both patterns,” focus should move to the error summary.

3. **Try valid submission**
   - Fill required fields correctly and submit.
   - You should hear a loading message (“Submitting…”) and then a success message.

4. **Jump links (Error summary / Both patterns)**
   - After submitting with errors, use the links in the error summary to move focus to each field and fix it.

## Tech stack

- **Next.js** (App Router)
- **React** 19
- **react-hook-form** – form state and validation
- **zod** + **@hookform/resolvers** – schema validation
- **Tailwind CSS** – styling

## License

MIT
