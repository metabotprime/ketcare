import test from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { connection, issueProof, verifyProof, sealSignup } from '../src/lib/waitlist-server';

const master = randomBytes(32);
process.env.KETCARE_WAITLIST_KEY = master.toString('hex');
const email = 'test@example.org';
const ip = '192.0.2.1';
const now = Date.now();
const host = 'ketcare.com';

test('fresh, expired, forged, moved, and cross-host forms fail', () => {
  const proof = issueProof(host,ip,now);
  assert(!verifyProof(proof,host,ip,now+2999));
  assert(verifyProof(proof,host,ip,now+3000));
  assert(!verifyProof(proof,host,ip,now+600000));
  assert(!verifyProof(proof,'www.ketcare.com',ip,now+4000));
  assert(!verifyProof(proof,host,'192.0.2.2',now+4000));
  assert(!verifyProof(proof.replace(/^./,'9'),host,ip,now+4000));
  assert(!verifyProof(proof+'z',host,ip,now+4000));
  assert.notEqual(issueProof(host,ip,now),proof);
});

test('shared throttling groups IPv6 privacy addresses and requires the platform header', () => {
  const net = (value:string) => connection({'x-vercel-forwarded-for':value});
  assert.equal(connection({'x-forwarded-for':ip}), null);
  assert.equal(net('2001:db8:1::1'),net('2001:db8:1:0:abcd::2'));
  assert.notEqual(net('2001:db8:2::1'),net('2001:db8:1::2'));
  assert.equal(net('not_an_ip'),null);
});

test('unique encryption, stable deduplication, authenticated readback and no raw identifiers', () => {
  const a = sealSignup(email,ip,'one');
  const b = sealSignup(email,ip,'two');
  assert.equal(a.fingerprint,b.fingerprint);
  assert.notEqual(a.sealed,b.sealed);
  assert.equal(a.networkTag,b.networkTag);
  assert.notEqual(a.ticket,b.ticket);
  assert(!JSON.stringify(a).includes(email) && !JSON.stringify(a).includes(ip));
  const raw = Buffer.from(a.sealed.slice(3),'base64url');
  const key=createHmac('sha256',master).update('encryption-v1\0').digest();
  const open = (aad:string) => {
    const decipher=createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));
    decipher.setAAD(Buffer.from(aad));
    decipher.setAuthTag(raw.subarray(-16));
    return Buffer.concat([decipher.update(raw.subarray(12,-16)),decipher.final()]).toString();
  };
  assert.equal(open(a.fingerprint),email);
  assert.throws(()=>open(b.networkTag));
});
