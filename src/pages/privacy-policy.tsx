import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { PrivacyText } from '@/components/waitlist/WaitlistPage';

type Props = { preview: boolean };
export const getServerSideProps: GetServerSideProps<Props> = async ({ res }) => {
  res.setHeader('Cache-Control', 'private, no-store');
  return { props: { preview: process.env.VERCEL_ENV !== 'production' } };
};

export default function Privacy({ preview }: Props) {
  return <main className="notice">
    <Head><title>Waitlist privacy | Ketcare</title></Head>
    <PrivacyText collecting={!preview} />
    <Link href="/">Back to Ketcare</Link>
  </main>;
}
