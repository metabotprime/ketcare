import { createCipheriv, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { IncomingHttpHeaders } from 'node:http';
import { neon } from '@neondatabase/serverless';

const hosts = new Set(['ketcare.com', 'www.ketcare.com', 'ketcare.vercel.app']);
export function approvedHost(host: string | undefined): host is string {
  return !!host && hosts.has(host);
}
export function canCollect(host?: string) {
  return process.env.VERCEL_ENV === 'production' && approvedHost(host) &&
    process.env.KETCARE_WAITLIST_ENABLED === 'true' &&
    !!process.env.KETCARE_WRITER_URL && /^[a-f0-9]{64}$/.test(process.env.KETCARE_WAITLIST_KEY || '');
}

function mac(label: string, value: string) {
  const secret = process.env.KETCARE_WAITLIST_KEY;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new Error('Waitlist unavailable');
  return createHmac('sha256', Buffer.from(secret, 'hex')).update(label + '\0' + value).digest();
}

export function connection(headers: IncomingHttpHeaders) {
  const forwarded = headers['x-vercel-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '';
  if (!isIP(ip)) return null;
  // Group temporary IPv6 addresses on a single /64. No IP is sent to storage.
  if (isIP(ip) === 6) {
    const parts = new URL('https://[' + ip + ']').hostname.slice(1, -1).split('::');
    const left = parts[0] ? parts[0].split(':') : [];
    const right = parts[1] ? parts[1].split(':') : [];
    return [...left, ...Array(8 - left.length - right.length).fill('0'), ...right].slice(0, 4).join(':');
  }
  return ip;
}

export function issueProof(host: string, network: string, now = Date.now()) {
  const payload = now + '.' + randomBytes(16).toString('hex');
  return payload + '.' + mac('form-v1', host + '|' + network + '|' + payload).toString('hex');
}

export function verifyProof(proof: unknown, host: string, network: string, now = Date.now()) {
  if (typeof proof !== 'string' || !/^\d{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(proof)) return false;
  const [time, nonce, signature] = proof.split('.');
  const age = now - Number(time);
  return age >= 3000 && age < 600000 &&
    timingSafeEqual(Buffer.from(signature, 'hex'), mac('form-v1', host + '|' + network + '|' + time + '.' + nonce));
}

export function sealSignup(email: string, network: string, proof: string) {
  const fingerprint = mac('address-v1', email).toString('hex');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', mac('encryption-v1', ''), iv);
  cipher.setAAD(Buffer.from(fingerprint));
  const body = Buffer.concat([iv, cipher.update(email, 'utf8'), cipher.final(), cipher.getAuthTag()]);
  return {
    fingerprint, sealed: 'v1.' + body.toString('base64url'),
    networkTag: mac('network-v1', network).toString('hex'),
    ticket: mac('nonce-v1', proof).toString('hex'),
  };
}

export async function storeSignup(email: string, network: string, proof: string): Promise<'limited' | 'stored' | 'reused'> {
  const url = process.env.KETCARE_WRITER_URL;
  if (!url) throw new Error('Waitlist unavailable');
  const item = sealSignup(email, network, proof);
  const sql = neon(url, { fetchOptions: { signal: AbortSignal.timeout(7500) } });
  const [result] = await sql`SELECT ketcare.join_waitlist(${item.fingerprint}, ${item.sealed}, ${item.networkTag}, ${item.ticket}) AS outcome`;
  if (!['stored', 'limited', 'reused'].includes(result?.outcome)) throw new Error('Unconfirmed signup');
  return result.outcome;
}

let readyUntil = 0;
// Never advertise a working list when production cannot reach the write-only routine.
export async function storageReady() {
  if (Date.now() < readyUntil) return true;
  const url = process.env.KETCARE_WRITER_URL;
  if (!url) return false;
  try {
    const sql = neon(url, { fetchOptions: { signal: AbortSignal.timeout(4500) } });
    const [state] = await sql`SELECT current_user = 'ketcare_waitlist_writer'
      AND has_function_privilege(current_user,'ketcare.join_waitlist(text,text,text,text)','EXECUTE')
      AND NOT has_table_privilege(current_user,'ketcare.signups','SELECT,INSERT,UPDATE,DELETE') AS ready`;
    if (state?.ready !== true) return false;
    readyUntil = Date.now() + 60000;
    return true;
  } catch {
    return false;
  }
}
