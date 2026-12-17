import { createHash } from 'node:crypto';
import Redis from 'ioredis';

let client: Redis | undefined;

function connect() {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error('Waitlist unavailable');
  if (!client || client.status === 'end') {
    client = new Redis(url, {
      lazyConnect: true, maxRetriesPerRequest: 0, retryStrategy: () => null,
      connectTimeout: 3000, commandTimeout: 5000, enableReadyCheck: false,
    });
    // All writes are awaited. Do not leak provider messages, identifiers or credentials to logs.
    client.on('error', () => {});
  }
  return client;
}

// Isolate the historical waitlist and per-address keys. HSETNX handles concurrent repeats
// without overwriting the first signup. Identical responses prevent address enumeration.
const WRITE = `
  local n = redis.call('INCR', KEYS[1])
  if n == 1 then redis.call('EXPIRE', KEYS[1], 600) end
  if n > 8 then return -1 end
  return redis.call('HSETNX', KEYS[2], ARGV[1], ARGV[2])
`;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export async function storeSignup(email: string, originIp: string, now = new Date(), db: Pick<Redis, 'eval'> = connect()) {
  const bucket = Math.floor(now.getTime() / 600000);
  const key = 'ketcare:{launch-v1}:throttle:' + digest(bucket + '|' + originIp);
  const entry = JSON.stringify({ email, timestamp: now.toISOString(), purpose: 'launch-updates-v1' });
  const result = await db.eval(WRITE, 2, key, 'ketcare:{launch-v1}:signups', digest(email), entry);
  if (result === -1) return 'limited';
  if (result !== 0 && result !== 1) throw new Error('Write not confirmed');
  return 'stored';
}
