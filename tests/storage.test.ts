import test from 'node:test';
import assert from 'node:assert/strict';
import RedisMock from 'ioredis-mock';
import { storeSignup } from '../src/lib/redis';

test('retries keep one consent record, limit bursts and preserve the old list', async () => {
  const db = new RedisMock();
  const email = 'test@example.org';
  const when = new Date('2026-12-17T15:00:05.000Z');
  const ip = '192.0.2.42';
  const target = 'ketcare:{launch-v1}:signups';
  try {
    await db.lpush('waitlist', 'historical');
    await db.set('waitlist:email:' + email, 'original');
    for (let i = 0; i < 8; i++) {
      const t = new Date(when.getTime() + i * 1000);
      assert.equal(await storeSignup(email, ip, t, db), 'stored');
    }
    assert.equal(await storeSignup('next@example.org', ip, when, db), 'limited');
    assert.equal(await db.hlen(target), 1);
    assert.deepEqual(JSON.parse((await db.hvals(target))[0]), {
      email, timestamp: when.toISOString(), purpose: 'launch-updates-v1',
    });
    const rateKeys = await db.keys('ketcare:{launch-v1}:throttle:*');
    assert.equal(rateKeys.length, 1);
    assert.ok(!rateKeys[0].includes(ip));
    assert.ok((await db.ttl(rateKeys[0])) > 0);
    assert.equal(await storeSignup('next@example.org', ip, new Date(when.getTime() + 600000), db), 'stored');
    assert.equal(await db.hlen(target), 2);
    assert.equal(await db.get('waitlist:email:' + email), 'original');
    assert.deepEqual(await db.lrange('waitlist', 0, -1), ['historical']);
  } finally { db.disconnect(); }
});
