import type { NextApiRequest, NextApiResponse } from 'next';
import { isIP } from 'node:net';
import { canCollect, parseEmail } from '@/lib/launch';
import { storeSignup } from '@/lib/redis';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };

export function createHandler(save: typeof storeSignup) {
  return async function waitlist(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('CDN-Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).end();
    }
    if (!canCollect()) return res.status(503).json({ success: false });
    const { origin, host } = req.headers;
    if (!['ketcare.com', 'www.ketcare.com'].includes(host || '') || origin !== 'https://' + host)
      return res.status(403).end();
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json')
      return res.status(415).end();
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => key !== 'email' && key !== 'website') || body.website !== '')
      return res.status(400).json({ success: false });
    const email = parseEmail(body.email);
    if (!email) return res.status(400).json({ success: false });

    const forwarded = req.headers['x-vercel-forwarded-for'];
    const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '';
    if (!isIP(ip)) return res.status(503).json({ success: false });
    try {
      const outcome = await save(email, ip);
      if (outcome === 'limited') {
        res.setHeader('Retry-After', '600');
        return res.status(429).json({ success: false });
      }
      return res.status(200).json({ success: true });
    } catch {
      return res.status(503).json({ success: false });
    }
  };
}

export default createHandler(storeSignup);
