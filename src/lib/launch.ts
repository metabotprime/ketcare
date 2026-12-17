// The clinical service is closed. Even waitlist collection requires a separate opt-in on production.
export function canCollect() {
  return process.env.VERCEL_ENV === 'production' &&
    process.env.KETCARE_WAITLIST_ENABLED === 'true' && Boolean(process.env.REDIS_URL);
}

export function parseEmail(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const value = input.trim().toLowerCase();
  if (value.length > 254 || value.includes('..')) return null;
  const [user, domain, extra] = value.split('@');
  if (extra !== undefined || !domain || !user || user.length > 64 || user.startsWith('.') || user.endsWith('.')) return null;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(user)) return null;
  const labels = domain.split('.');
  if (labels.length < 2 || !/^[a-z]{2,63}$/.test(labels.at(-1)!)) return null;
  return labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ? value : null;
}
