# Ketcare waitlist

Ketcare has not launched. This branch serves a launch waitlist, a privacy notice and a 404 page. No patient intake, scheduling, checkout, clinical advice, administration or mail delivery is available. The former site can be recovered separately from the parent commit. Do not import WordPress markup or mailing lists into this repository.

## Local review

Use Node 22 and run `npm ci`, then `npm run dev -- --hostname 127.0.0.1`. No environment file is required. Run `npm run type-check`, `npm run lint`, `npm test`, `npm audit` and `npm run build` before handoff. The unit tests use isolated inputs without live submissions.

To make the private, self-contained HTML version, run `npm run preview:offline -- "$HOME/Ketcare-waitlist.html"` with a new local filename outside this checkout. This renders the same waitlist view with media and fonts embedded. It blocks network connections and form submissions.

## Release boundaries

The Vercel build runs type checking, lint, tests and Next.js. Before release, review the exact page, waitlist purpose, privacy contact and data handling. The treatment program is closed. Never use historical contact inquiries for outreach or import them into this form.

- The signup UI is simulated in previews. In production it opens only on the approved apex, www and stable project hostname, with KETCARE_WAITLIST_ENABLED set to true, KETCARE_WRITER_URL, KETCARE_WAITLIST_KEY, a platform connection header and a successful database permission check. Otherwise visitors see the closed notice.
- The server rejects foreign origins, old, too-fast or replayed proofs, filled bot traps, unexpected fields, malformed addresses and unsupported requests. A single database function limits each connection group to five attempts per ten minutes. Repeated submissions keep the first record and reveal no membership information.
- Apply db/001_waitlist.sql once to a new isolated Postgres database after provisioning the restricted writer role. The application uses only that role. Keep its URL and the separate random 32-byte hex encryption key in production server configuration. Never rotate the key without a verified migration. Without the key, encrypted addresses cannot be recovered.
- A keyed fingerprint identifies the normalized address. AES-256-GCM protects the email with a per-record nonce and authenticates the fingerprint. The database stores a purpose version and first signup timestamp. It also stores keyed throttle tags and consumed proof hashes, which expire after ten minutes and are purged on the next authorized write. No raw IP addresses, names, health fields or contact bodies are stored by this form.
- Honor removal requests through the verified privacy mailbox using authenticated administrative access. Retire the data when the waitlist closes. Keep it out of logs, client bundles, downloadable public files, advertising systems and email automation. Enable no sending or clinical workflows as part of a deployment.
- Crawler access to page URLs is intentional so retired pages can return 404. Only the homepage at `https://ketcare.com/` is eligible for indexing in production. Other responses retain a noindex header where served by the app.
