import type { NextApiRequest, NextApiResponse } from 'next';
import { parseEmail } from '@/lib/launch';
import { approvedHost, canCollect, connection, verifyProof, storeSignup } from '@/lib/waitlist-server';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };

export function createHandler(save: typeof storeSignup) {
  return async function waitlist(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('CDN-Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).end();
    }
    const { origin, host } = req.headers;
    if (!approvedHost(host) || origin !== 'https://' + host)
      return res.status(403).end();
    if (!canCollect(host)) return res.status(503).json({ success: false });
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json')
      return res.status(415).end();
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => key !== 'email' && key !== 'website' && key !== 'proof') || body.website !== '')
      return res.status(400).json({ success: false });
    const email = parseEmail(body.email);
    if (!email) return res.status(400).json({ success: false });

    const network = connection(req.headers);
    if (!network) return res.status(503).json({ success: false });
    if (!verifyProof(body.proof, host, network)) return res.status(409).end();
    try {
      const outcome = await save(email, network, body.proof);
      if (outcome === 'reused') return res.status(409).end();
      if (outcome === 'limited') {
        res.setHeader('Retry-After', '600');
        return res.status(429).end();
      }
      if (outcome !== 'stored') return res.status(503).end();
      return res.status(200).json({ success: true });
    } catch {
      return res.status(503).json({ success: false });
    }
  };
}

export default createHandler(storeSignup);
