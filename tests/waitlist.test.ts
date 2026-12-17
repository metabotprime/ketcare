import test from 'node:test';
import assert from 'node:assert/strict';
import type { NextApiRequest, NextApiResponse } from 'next';
import { createHandler } from '../src/pages/api/waitlist';
import { parseEmail } from '../src/lib/launch';
import { canCollect, issueProof } from '../src/lib/waitlist-server';
import type { storeSignup } from '../src/lib/waitlist-server';

// Unit tests only. No HTTP requests, live environment or Redis connection.
process.env.KETCARE_WRITER_URL = 'unavailable';
process.env.KETCARE_WAITLIST_KEY = '2'.repeat(64);
process.env.KETCARE_WAITLIST_ENABLED = 'true';
process.env.VERCEL_ENV = 'production';

const input = { email: '  Tester+One@EXAMPLE.org ', website: '', proof: issueProof('ketcare.com','192.0.2.10',Date.now()-8000) };
const headers = { host: 'ketcare.com', origin: 'https://ketcare.com',
  'content-type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.10' };

async function run(save: typeof storeSignup, overrides: Record<string, unknown> = {}) {
  const req = { method: 'POST', headers, body: input, ...overrides } as unknown as NextApiRequest;
  const output: { code: number; body?: unknown; headers: Record<string, string> } = { code: 0, headers: {} };
  const res = {
    setHeader(name: string, value: string) { output.headers[name] = value; },
    status(code: number) { output.code = code; return this; },
    json(body: unknown) { output.body = body; },
    end() {},
  } as unknown as NextApiResponse;
  await createHandler(save)(req, res);
  assert.equal(output.headers['Cache-Control'], 'private, no-store');
  assert.equal(output.headers['CDN-Cache-Control'], 'no-store');
  return output;
}

test('accepts only a single plausible email', () => {
  assert.equal(parseEmail(input.email), 'tester+one@example.org');
  for (const bad of [null, 0, {}, [], ['mail@example.org'], 'abc', 'a@b', 'a@.com', 'a@b..com',
    'a\nb@z.com', 'a@b.c@d.org', 'x..y@z.org', 'x'.repeat(65) + '@z.org']) assert.equal(parseEmail(bad), null);
});

test('previews and unapproved or unconfigured production never collect', async () => {
  let calls = 0;
  try {
    for (const [env, enabled, database] of [['preview','true','configured'], ['development','true','configured'],
      ['production','false','configured'], ['production','true','']]) {
      process.env.VERCEL_ENV = env;
      process.env.KETCARE_WAITLIST_ENABLED = enabled;
      process.env.KETCARE_WRITER_URL = database;
      assert.equal(canCollect('ketcare.com'), false);
      assert.equal((await run(async () => { calls++; return 'stored'; })).code, 503);
    }
    assert.equal(calls, 0);
  } finally {
    process.env.VERCEL_ENV = 'production';
    process.env.KETCARE_WAITLIST_ENABLED = 'true';
    process.env.KETCARE_WRITER_URL = 'unavailable';
process.env.KETCARE_WAITLIST_KEY = '2'.repeat(64);
  }
});

test('rejects cross-site, non-JSON, malformed, clinical and bot input before storage', async () => {
  let calls = 0;
  const save = async () => { calls++; return 'stored' as const; };
  for (const body of [null, [], {}, { email: 'not-an-address', website: '' }, { ...input, condition: 'x' },
    { ...input, website: 'nonempty' }, { ...input, state: 'NY' }, { email: input.email }])
    assert.equal((await run(save, { body })).code, 400);
  assert.equal((await run(save, { method: 'GET' })).code, 405);
  assert.equal((await run(save, { headers: { ...headers, origin: 'https://example.org' } })).code, 403);
  assert.equal((await run(save, { headers: { ...headers, 'content-type': 'text/plain' } })).code, 415);
  assert.equal((await run(save, { headers: { ...headers, 'x-vercel-forwarded-for': '' } })).code, 503);
  for (const proof of ['',null,'bad',issueProof('ketcare.com','192.0.2.10'),issueProof('www.ketcare.com','192.0.2.10',Date.now()-4000)])
    assert.equal((await run(save, {body:{...input,proof}})).code,409);
  assert.equal(calls, 0);
});

test('only a confirmed save succeeds and failures do not disclose anything', async () => {
  const ok = await run(async (email, ip) => {
    assert.equal(email, 'tester+one@example.org');
    assert.equal(ip, '192.0.2.10');
    return 'stored';
  });
  assert.equal(ok.code, 200);
  assert.deepEqual(ok.body, { success: true });
  const failed = await run(async () => { throw new Error('sensitive detail'); });
  assert.equal(failed.code, 503);
  assert.deepEqual(failed.body, { success: false });
  assert.equal((await run(async () => 'limited')).code, 429);
});

test('replay, invalid storage responses and public aliases never show success',async()=>{
  assert.equal((await run(async()=> 'reused')).code,409);
  assert.equal((await run(async()=> undefined as never)).code,503);
  assert.equal(canCollect('ketcare.vercel.app'),true);
  assert.equal(canCollect('ketcare-preview.vercel.app'),false);
  assert.equal(canCollect('ketcare.com'),true);
  assert.equal(canCollect('www.ketcare.com'),true);
});
