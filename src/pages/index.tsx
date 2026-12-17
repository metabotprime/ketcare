import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import { WaitlistPage } from '@/components/waitlist/WaitlistPage';
import { canCollect, connection, issueProof, storageReady } from '@/lib/waitlist-server';

const canonicalUrl = 'https://ketcare.com/';
const blockedRobots = 'noindex, nofollow, noarchive, nosnippet';

type Props = { collecting: boolean; preview: boolean; proof: string; indexable: boolean };
export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res, resolvedUrl }) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  const host = req.headers.host || '';
  const network = connection(req.headers);
  const preview = process.env.VERCEL_ENV !== 'production';
  const indexable = !preview && host === 'ketcare.com' && resolvedUrl === '/';
  if (!indexable) res.setHeader('X-Robots-Tag', blockedRobots);
  const collecting = !!network && canCollect(host) && await storageReady();
  const proof = collecting && network ? issueProof(host, network) : '';
  return { props: { collecting, preview, proof, indexable } };
};

export default function Home(props: Props) {
  return <>
    <Head>
      <title>Ketcare | Online ketamine care waitlist</title>
      <meta name="description" content="Ketcare hasn’t launched yet. Join the email waitlist for updates about our planned online ketamine service. Patient enrollment is closed." />
      {props.indexable
        ? <link rel="canonical" href={canonicalUrl} />
        : <meta name="robots" content={blockedRobots} />}
    </Head>
    <WaitlistPage {...props} />
  </>;
}
