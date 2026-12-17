import { type FormEvent, useRef, useState } from 'react';
import { parseEmail } from '@/lib/launch';

export function WaitlistForm({ collecting }: { collecting: boolean }) {
  const [phase, setPhase] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === 'sending') return;
    const email = parseEmail(input.current?.value);
    if (!email) {
      setPhase('error');
      setError('Enter a valid email address to continue.');
      input.current?.focus();
      return;
    }
    if (!collecting) {
      event.currentTarget.reset();
      setPhase('success');
      return;
    }
    const website = new FormData(event.currentTarget).get('website');
    setPhase('sending');
    try {
      const response = await fetch('/api/waitlist/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok && (await response.json()).success === true) {
        setPhase('success');
        return;
      }
      setError(response.status === 429 ? 'Please wait a few minutes before trying again.' :
        'We couldn’t confirm your signup. Please try again later.');
    } catch {
      setError('We couldn’t confirm your signup. Please try again later.');
    }
    setPhase('error');
  }

  return (
    <div className="formArea">
      <div role="status" aria-live="polite">
        {phase === 'success' && (
          <div className="thanks">
            <span className="check" aria-hidden="true">✓</span>
            <div>
              <strong>{collecting ? 'You’re on the waitlist.' : 'Preview complete.'}</strong>
              <p>{collecting ? 'We’ll email you when Ketcare opens.' : 'No email was sent or saved.'}</p>
              <button type="button" onClick={() => {
                setPhase('idle');
                requestAnimationFrame(() => input.current?.focus());
              }}>{collecting ? 'Use another address' : 'Try again'}</button>
            </div>
          </div>
        )}
      </div>
      {phase !== 'success' && (
        <form method="post" action="/api/waitlist/" onSubmit={submit} noValidate>
          <label className="sr" htmlFor="email">Email address</label>
          <div className="entry">
            <div className="emailField">
              <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
                <path d="m3 6 7.6 6a2.3 2.3 0 0 0 2.8 0L21 6" />
              </svg>
              <input id="email" ref={input} type="email" inputMode="email" autoComplete={collecting ? 'email' : 'off'}
                autoCapitalize="none" spellCheck={false} placeholder="Enter your email" required maxLength={254}
                aria-describedby="email-note email-error" aria-invalid={phase === 'error'}
                onChange={() => { if (phase === 'error') setPhase('idle'); }} />
            </div>
            <input type="text" name="website" className="trap" autoComplete="off" tabIndex={-1} aria-hidden="true" />
            <button type="submit" className="join" disabled={phase === 'sending'}>
              {phase === 'sending' ? 'Joining…' : 'Join waitlist'}
              <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m-6-6 6 6-6 6" />
              </svg>
            </button>
          </div>
          <p role="alert" id="email-error">{phase === 'error' ? error : ''}</p>
          <p className="note" id="email-note">
            <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
              <rect x="3.7" y="8.3" width="12.6" height="9.4" rx="2" /><path d="M6 8V6a4 4 0 0 1 8 0v2" />
            </svg>
            {collecting ? 'By joining, you agree to receive Ketcare launch updates only.' :
              'Preview only. Your email won’t be sent or saved.'}
          </p>
        </form>
      )}
    </div>
  );
}
