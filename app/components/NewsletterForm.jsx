import {useEffect, useId, useRef} from 'react';
import {useFetcher} from 'react-router';

/**
 * Newsletter signup posting to the /newsletter action via a fetcher, with
 * pending, success and error states. (Requires JavaScript: /newsletter is a
 * resource route, so a no-JS POST would return raw JSON.)
 */
export function NewsletterForm() {
  const fetcher = useFetcher({key: 'newsletter'});
  const id = useId();
  const inputRef = useRef(null);
  const pending = fetcher.state !== 'idle';
  const result = fetcher.data;

  useEffect(() => {
    if (result?.ok && inputRef.current) inputRef.current.value = '';
  }, [result]);

  return (
    <fetcher.Form method="post" action="/newsletter" className="newsletter-form" noValidate>
      <div className="inline-field">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          ref={inputRef}
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          aria-invalid={result && !result.ok ? true : undefined}
          aria-describedby={`${id}-status`}
        />
        {/* Honeypot — hidden from people and assistive tech */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          className="hp-field"
          aria-hidden="true"
        />
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      <p
        id={`${id}-status`}
        className={`form-status${result ? (result.ok ? ' is-success' : ' is-error') : ''}`}
        role="status"
        aria-live="polite"
      >
        {result ? (result.ok ? result.message ?? 'Thanks!' : result.error) : ''}
      </p>
    </fetcher.Form>
  );
}
