# Ketcare waitlist

Ketcare has not launched. This branch serves a waitlist, a privacy notice and a 404 page. No patient intake, scheduling, checkout, clinical advice, administration or mail delivery is available. The former site can be recovered separately from the parent commit. Do not import WordPress markup or mailing lists into this repository.

## Local review

Use Node 22 and run `npm ci`, then `npm run dev -- --hostname 127.0.0.1`. No environment file is required. Run `npm run type-check`, `npm run lint`, `npm test`, `npm audit` and `npm run build` before handoff. The storage tests use a mock.

To make the private, self-contained HTML version, run `npm run preview:offline -- "$HOME/Ketcare-waitlist.html"` with a new local filename outside this checkout. This renders the same waitlist view with media and fonts embedded. It blocks network connections and form submissions.

## Release boundaries

- Keep the preview private. Search directives do not control access. Every route sends a noindex header. Crawlers can read the retired URLs and see the 404 response if a reviewed version eventually replaces the site.
- Collection defaults to disabled. Local and preview builds simulate the form and disclose that no address was saved. The API requires Vercel production, an explicit KETCARE_WAITLIST_ENABLED value of true and a working REDIS_URL. Only HTTPS requests from the matching Ketcare domain with a trusted client IP header may save an address. An unavailable store must never result in a success message.
- Keep production credentials out of this checkout. Confirm the runtime, domain, storage ownership, backups and retention, permission to process launch requests, privacy notice, removal contact, email wording and content review before a separate decision to publish or enable collection. Verify the provider path in an approved isolated test environment before relying on it. A future store must not overwrite earlier records.
- The signup record contains a normalized address, timestamp and purpose. The write is atomic and preserves the first signup. A temporary per-connection limit uses a time-bucketed hash. Never give the browser access to lists or database credentials.
- Never treat a signup as permission for clinical intake or unrelated marketing. Publishing a notice, collecting addresses and opening clinical services require separate decisions.
